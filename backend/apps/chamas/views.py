from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Sum, Count
from django.shortcuts import get_object_or_404
from .models import Chama, Contribution, Payout, ChamaInvite
from .serializers import (
    ChamaSerializer, 
    ContributionSerializer, 
    PayoutSerializer, 
    ChamaInviteSerializer,
    GroupGoalSerializer
)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def hub_summary(request):
    """Get overall chama contribution summary."""
    total_contrib = Contribution.objects.filter(member=request.user).aggregate(total=Sum('amount'))['total'] or 0
    active_groups = Chama.objects.filter(members=request.user).count()
    
    return Response({
        'data': {
            'total_contributions': total_contrib,
            'active_groups_count': active_groups
        }
    })

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def list_chamas(request):
    """List all chamas user is part of or create a new one."""
    if request.method == 'GET':
        queryset = (
            Chama.objects.filter(members=request.user)
            .select_related('creator')
            .annotate(
                members_count_annotated=Count('members', distinct=True),
                total_contributed_annotated=Sum('contributions__amount')
            )
            .only(
                'id', 'name', 'target_amount', 'contribution_amount', 
                'frequency', 'created_at', 'creator__id', 'creator__name'
            )
        )
        serializer = ChamaSerializer(queryset, many=True)
        return Response({'data': serializer.data})
    
    elif request.method == 'POST':
        serializer = ChamaSerializer(data=request.data)
        if serializer.is_valid():
            chama = serializer.save(creator=request.user)
            chama.members.add(request.user)
            return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def chama_detail(request, chama_id):
    """Get detailed information about a specific chama."""
    queryset = (
        Chama.objects.select_related('creator')
        .prefetch_related('members')
        .annotate(
            total_contributed=Sum('contributions__amount')
        )
    )
    chama = get_object_or_404(queryset, id=chama_id, members=request.user)
    serializer = ChamaSerializer(chama)
    
    # Calculate progress using annotated value
    total_contributed = chama.total_contributed or 0
    progress = (total_contributed / chama.target_amount) if chama.target_amount > 0 else 0
    
    # Get user's next payout
    next_payout = Payout.objects.filter(
        chama=chama, 
        member=request.user, 
        status__in=['pending', 'upcoming']
    ).order_by('scheduled_date').first()
    
    data = serializer.data
    data['current_amount'] = total_contributed
    data['progress'] = round(float(progress), 2)
    data['user_next_payout'] = PayoutSerializer(next_payout).data if next_payout else None
    
    # Get members efficiently
    from apps.users.serializers import UserSerializer
    data['members_list'] = UserSerializer(chama.members.all(), many=True).data
    
    return Response({'data': data})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def chama_contributions(request, chama_id):
    """Get contribution history for a specific chama."""
    chama = get_object_or_404(Chama, id=chama_id, members=request.user)
    queryset = Contribution.objects.filter(chama=chama).order_by('-created_at')
    serializer = ContributionSerializer(queryset, many=True)
    return Response({'data': serializer.data})

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_member(request, chama_id):
    """Add a member to a chama group."""
    chama = get_object_or_404(Chama, id=chama_id, creator=request.user)
    phone = request.data.get('phone')
    if not phone:
        return Response({'error': 'Phone number required'}, status=400)
    
    from django.contrib.auth import get_user_model
    User = get_user_model()
    user_to_add = User.objects.filter(phone=phone).first()
    
    if not user_to_add:
        return Response({'error': 'User not found on Mazungumzo'}, status=404)
    
    chama.members.add(user_to_add)
    return Response({'message': f'Added {user_to_add.name} to {chama.name}'})

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_chama(request):
    """Create a new chama group."""
    serializer = ChamaSerializer(data=request.data)
    if serializer.is_valid():
        chama = serializer.save(creator=request.user)
        chama.members.add(request.user)
        return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def recent_contributions(request):
    """Get recent contributions across all user's chamas."""
    user_chamas = Chama.objects.filter(members=request.user)
    queryset = Contribution.objects.filter(chama__in=user_chamas).order_by('-created_at')[:10]
    serializer = ContributionSerializer(queryset, many=True)
    return Response({'data': serializer.data})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_payouts(request):
    """List scheduled and past payouts for user's chamas."""
    user_chamas = Chama.objects.filter(members=request.user)
    queryset = Payout.objects.filter(chama__in=user_chamas).order_by('scheduled_date')
    serializer = PayoutSerializer(queryset, many=True)
    return Response({'data': serializer.data})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_invites(request):
    """List pending invitations for the current user."""
    queryset = ChamaInvite.objects.filter(phone=request.user.phone, status='pending')
    serializer = ChamaInviteSerializer(queryset, many=True)
    return Response({'data': serializer.data})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def contribution_goals(request):
    """Get contribution goals and progress for user's chamas."""
    queryset = Chama.objects.filter(members=request.user)
    serializer = GroupGoalSerializer(queryset, many=True, context={'request': request})
    return Response({'data': serializer.data})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def group_ledger(request):
    """Get a unified ledger of all transactions across user's chamas."""
    user_chamas = Chama.objects.filter(members=request.user)
    
    # This is a simplified ledger combining contributions and payouts
    contributions = Contribution.objects.filter(chama__in=user_chamas)
    payouts = Payout.objects.filter(chama__in=user_chamas, status='completed')
    
    ledger = []
    for c in contributions:
        ledger.append({
            'id': f"c-{c.id}",
            'member_name': c.member.name,
            'amount': c.amount,
            'transaction_type': 'contribution',
            'created_at': c.created_at,
            'description': f"Contribution to {c.chama.name}"
        })
    
    for p in payouts:
        ledger.append({
            'id': f"p-{p.id}",
            'member_name': p.member.name,
            'amount': p.amount,
            'transaction_type': 'payout',
            'created_at': p.paid_at,
            'description': f"Payout from {p.chama.name}"
        })
        
    ledger.sort(key=lambda x: x['created_at'], reverse=True)
    
    return Response({'data': ledger[:20]})
