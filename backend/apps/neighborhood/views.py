from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Estate, Notice, Poll, PollOption, PollVote, ServicePro, GatePass, SOSAlert
from .serializers import (
    EstateSerializer, NoticeSerializer, PollSerializer, 
    ServiceProSerializer, GatePassSerializer
)
import random
import string

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def list_estates(request):
    """List all estates or create a new one."""
    if request.method == 'GET':
        q = request.query_params.get('q', '')
        estates = Estate.objects.all()
        if q:
            estates = estates.filter(name__icontains=q) | estates.filter(location__icontains=q)

        serializer = EstateSerializer(estates, many=True)
        return Response({'data': serializer.data})
    
    elif request.method == 'POST':
        # Manual creation of a new estate community
        name = request.data.get('name')
        location = request.data.get('location', 'Kenya')
        
        if not name:
            return Response({'error': 'Estate name is required'}, status=400)
            
        estate = Estate.objects.create(name=name, location=location)
        
        # Initialize with a welcome notice
        Notice.objects.create(
            estate=estate,
            author=request.user,
            title=f"Welcome to {name}",
            body=f"This community has just been registered on Mazungumzo. Start by posting a notice or alert!",
            type='info'
        )
        
        return Response({'data': EstateSerializer(estate).data}, status=status.HTTP_201_CREATED)

@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def join_estate(request, estate_id):
    """Assign the user to an estate."""
    estate = get_object_or_404(Estate, id=estate_id)
    request.user.estate = estate
    request.user.save()
    return Response({'message': f'Joined {estate.name}'})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard(request):
    """Get all neighborhood data for the user's estate."""
    estate = request.user.estate
    if not estate:
        # Fallback to first estate for demo
        estate = Estate.objects.first()
        
    if not estate:
        # Return a "Welcome" state rather than a 404
        return Response({
            'data': {
                'estate_name': 'Mazungumzo Neighborhood',
                'notices': [],
                'polls': [],
                'services': [],
            }
        }, status=status.HTTP_200_OK)
        
    notices = (
        Notice.objects.filter(estate=estate)
        .select_related('author')
        .only('id', 'title', 'body', 'type', 'created_at', 'author__id', 'author__name')
    )[:10]
    polls = (
        Poll.objects.filter(estate=estate)
        .prefetch_related('options', 'votes')
        .select_related('creator')
        .only('id', 'question', 'expires_at', 'created_at', 'creator__id', 'creator__name')
    )[:5]
    services = ServicePro.objects.filter(estate=estate).only('id', 'name', 'category', 'phone', 'is_vetted')
    
    return Response({
        'data': {
            'estate_name': estate.name,
            'notices': NoticeSerializer(notices, many=True, context={'request': request}).data,
            'polls': PollSerializer(polls, many=True, context={'request': request}).data,
            'services': ServiceProSerializer(services, many=True).data,
        }
    })

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_notice(request):
    """Create a new community notice."""
    if not request.user.estate:
        return Response({'error': 'You must belong to an estate'}, status=400)
        
    serializer = NoticeSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(author=request.user, estate=request.user.estate)
        return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def vote_poll(request, poll_id):
    """Vote for an option in a poll."""
    poll = get_object_or_404(Poll, id=poll_id)
    option_id = request.data.get('optionId')
    option = get_object_or_404(PollOption, id=option_id, poll=poll)
    
    # Check if already voted
    if PollVote.objects.filter(poll=poll, user=request.user).exists():
        return Response({'error': 'Already voted'}, status=status.HTTP_400_BAD_REQUEST)
        
    PollVote.objects.create(poll=poll, option=option, user=request.user)
    option.votes_count += 1
    option.save()
    
    return Response({'message': 'Vote recorded'})

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def generate_gate_pass(request):
    """Generate a temporary QR code gate pass."""
    if not request.user.estate:
        return Response({'error': 'You must belong to an estate'}, status=status.HTTP_400_BAD_REQUEST)
        
    visitor_name = request.data.get('visitor_name', '')
    # Generate unique code
    code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    
    pass_obj = GatePass.objects.create(
        estate=request.user.estate,
        user=request.user,
        visitor_name=visitor_name,
        code=code,
        expires_at=timezone.now() + timezone.timedelta(hours=24)
    )
    
    return Response({
        'data': {
            'code': code,
            'visitor_name': visitor_name,
            'expires_at': pass_obj.expires_at
        }
    })

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def trigger_sos(request):
    """Trigger an emergency SOS alert."""
    if not request.user.estate:
        return Response({'error': 'You must belong to an estate'}, status=status.HTTP_400_BAD_REQUEST)
        
    SOSAlert.objects.create(
        estate=request.user.estate,
        user=request.user
    )
    return Response({'message': 'SOS alert broadcasted to security and neighbors.'})
