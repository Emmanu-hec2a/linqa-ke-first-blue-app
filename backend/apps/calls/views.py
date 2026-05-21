"""
Call history API views.
"""

from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.calls.models import Call
from apps.calls.serializers import CallCreateSerializer, CallSerializer, CallUpdateSerializer
from apps.users.models import BlockedUser

User = get_user_model()


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def calls(request):
    """List call history or create a call record."""
    if request.method == 'GET':
        queryset = Call.objects.filter(
            Q(caller=request.user) | Q(receiver=request.user)
        ).select_related('caller', 'receiver')[:50]
        return Response({'data': CallSerializer(queryset, many=True).data})

    serializer = CallCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    receiver_id = serializer.validated_data['receiver_id']

    try:
        receiver = User.objects.get(id=receiver_id, is_active=True)
    except User.DoesNotExist:
        return Response({'error': 'Receiver not found'}, status=status.HTTP_404_NOT_FOUND)

    if receiver == request.user:
        return Response({'error': 'You cannot call yourself'}, status=status.HTTP_400_BAD_REQUEST)

    is_blocked = BlockedUser.objects.filter(
        Q(blocker=request.user, blocked=receiver) | Q(blocker=receiver, blocked=request.user)
    ).exists()
    if is_blocked:
        return Response({'error': 'Call blocked'}, status=status.HTTP_403_FORBIDDEN)

    call = Call.objects.create(
        caller=request.user,
        receiver=receiver,
        type=serializer.validated_data['type'],
        status=Call.OUTGOING,
    )
    return Response({'data': CallSerializer(call).data}, status=status.HTTP_201_CREATED)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def call_detail(request, call_id):
    """Update a call state."""
    try:
        call = Call.objects.get(Q(caller=request.user) | Q(receiver=request.user), id=call_id)
    except Call.DoesNotExist:
        return Response({'error': 'Call not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = CallUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    new_status = serializer.validated_data['status']

    if new_status == 'answered':
        call.answered_at = call.answered_at or timezone.now()
        call.status = 'ongoing'
    elif new_status == 'ended':
        call.ended_at = call.ended_at or timezone.now()
        call.status = 'ended'
    else:
        call.status = new_status
        call.ended_at = call.ended_at or timezone.now()

    call.save(update_fields=['status', 'answered_at', 'ended_at'])
    return Response({'data': CallSerializer(call).data})
