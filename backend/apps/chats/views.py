"""
Conversation and message API views.
"""

from django.contrib.auth import get_user_model
from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.chats.models import Conversation, ConversationMember, Message, MessageStatus, Reaction
from apps.chats.serializers import (
    ConversationDetailSerializer,
    ConversationSerializer,
    MessageCreateSerializer,
    MessageSerializer,
)
from apps.users.models import BlockedUser

User = get_user_model()


def _conversation_for_user(user, conversation_id):
    return get_object_or_404(
        Conversation.objects.filter(members__user=user).distinct(),
        id=conversation_id,
    )


def _blocked_pair_exists(user_ids):
    return BlockedUser.objects.filter(
        Q(blocker_id__in=user_ids, blocked_id__in=user_ids)
    ).exists()


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def conversations(request):
    """List conversations or create a direct/group conversation."""
    from django.core.cache import cache
    
    if request.method == 'GET':
        cache_key = f"user_inbox:{request.user.id}"
        cached_data = cache.get(cache_key)
        if cached_data:
            return Response({'data': cached_data})

        from django.db.models import Max, OuterRef, Subquery, Count, Q, Prefetch
        from apps.chats.models import Message

        # Get last message id for each conversation
        last_message_subquery = Message.objects.filter(
            conversation=OuterRef('pk')
        ).order_by('-created_at').values('id')[:1]

        # Prefetch only the last message for display
        messages_prefetch = Prefetch(
            'messages',
            queryset=Message.objects.order_by('-created_at').only('id', 'text', 'type', 'created_at', 'sender_id', 'conversation_id').select_related('sender'),
            to_attr='prefetched_messages'
        )

        queryset = (
            Conversation.objects.filter(members__user=request.user)
            .annotate(
                last_message_at=Max('messages__created_at'),
                last_message_id=Subquery(last_message_subquery),
                members_count=Count('members', distinct=True),
                unread_count=Count(
                    'messages',
                    filter=Q(messages__statuses__user=request.user, messages__statuses__status='delivered'),
                    distinct=True
                )
            )
            .prefetch_related('members__user', messages_prefetch)
            .select_related('created_by')
            .order_by('-last_message_at')
            .only('id', 'type', 'name', 'avatar', 'created_at')
            .distinct()
        )
        
        # We need to map the annotated fields to what the serializer expects if we don't change the serializer fields to IntegerField
        # Actually, let's update the serializer to use the annotated names or just 'unread_count' and 'members_count'

        serializer = ConversationSerializer(
            queryset,
            many=True,
            context={'request': request},
        )
        data = serializer.data
        cache.set(cache_key, data, 30)
        return Response({'data': data})

    conversation_type = request.data.get('type', Conversation.DIRECT)
    participant_ids = request.data.get('participant_ids') or []
    name = (request.data.get('name') or '').strip()

    if conversation_type not in {Conversation.DIRECT, Conversation.GROUP}:
        return Response({'error': 'Invalid conversation type'}, status=status.HTTP_400_BAD_REQUEST)

    if not isinstance(participant_ids, list):
        return Response({'error': 'participant_ids must be a list'}, status=status.HTTP_400_BAD_REQUEST)

    users = list(User.objects.filter(id__in=participant_ids, is_active=True))
    if len(users) != len(set(participant_ids)):
        return Response({'error': 'One or more participants were not found'}, status=status.HTTP_400_BAD_REQUEST)

    member_ids = {request.user.id, *[user.id for user in users]}
    if _blocked_pair_exists(member_ids):
        return Response({'error': 'Conversation cannot include blocked users'}, status=status.HTTP_403_FORBIDDEN)

    if conversation_type == Conversation.DIRECT:
        if len(member_ids) != 2:
            return Response(
                {'error': 'Direct conversations require exactly one other participant'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        existing = (
            Conversation.objects.filter(type=Conversation.DIRECT, members__user_id=request.user.id)
            .annotate(member_count=Count('members'))
            .filter(member_count=2, members__user_id=next(user_id for user_id in member_ids if user_id != request.user.id))
            .first()
        )
        if existing:
            return Response({'data': ConversationDetailSerializer(existing).data}, status=status.HTTP_200_OK)

    if conversation_type == Conversation.GROUP and not name:
        return Response({'error': 'Group name is required'}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        conversation = Conversation.objects.create(
            type=conversation_type,
            name=name if conversation_type == Conversation.GROUP else '',
            created_by=request.user,
        )
        ConversationMember.objects.bulk_create(
            [
                ConversationMember(
                    conversation=conversation,
                    user_id=user_id,
                    is_admin=(user_id == request.user.id),
                )
                for user_id in member_ids
            ]
        )

    return Response(
        {'data': ConversationDetailSerializer(conversation).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def conversation_detail(request, conversation_id):
    conversation = _conversation_for_user(request.user, conversation_id)
    return Response({'data': ConversationDetailSerializer(conversation).data})


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def messages(request, conversation_id):
    conversation = _conversation_for_user(request.user, conversation_id)

    if request.method == 'GET':
        from core.pagination import MessageCursorPagination
        
        queryset = (
            Message.objects.filter(conversation=conversation)
            .select_related('sender')
            .prefetch_related('reactions', 'statuses')
            .only(
                'id', 'text', 'type', 'media_url', 'media_size', 
                'is_deleted', 'created_at', 'sender__id', 'sender__name', 'sender__avatar'
            )
            .order_by('-created_at')
        )
        
        paginator = MessageCursorPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = MessageSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    serializer = MessageCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    media_file = data.get('media_file')
    media_url = ''
    media_size = None

    if media_file:
        saved_path = default_storage.save(f'messages/{conversation.id}/{media_file.name}', media_file)
        media_url = default_storage.url(saved_path)
        media_size = media_file.size

    reply_to = None
    if data.get('reply_to'):
        reply_to = get_object_or_404(Message, id=data['reply_to'], conversation=conversation)

    with transaction.atomic():
        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            type=data.get('type', Message.TEXT),
            text=data.get('text', ''),
            media_url=media_url,
            media_size=media_size,
            reply_to=reply_to,
        )
        recipient_ids = ConversationMember.objects.filter(
            conversation=conversation
        ).exclude(user=request.user).values_list('user_id', flat=True)
        MessageStatus.objects.bulk_create(
            [
                MessageStatus(message=message, user_id=user_id, status=MessageStatus.DELIVERED)
                for user_id in recipient_ids
            ],
            ignore_conflicts=True,
        )

    # Invalidate inbox caches for all participants
    from django.core.cache import cache
    member_ids = ConversationMember.objects.filter(conversation=conversation).values_list('user_id', flat=True)
    for mid in member_ids:
        cache.delete(f"user_inbox:{mid}")

    return Response({'data': MessageSerializer(message).data}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_read(request, conversation_id):
    conversation = _conversation_for_user(request.user, conversation_id)
    now = timezone.now()
    ConversationMember.objects.filter(conversation=conversation, user=request.user).update(last_read_at=now)
    unread_messages = Message.objects.filter(conversation=conversation).exclude(sender=request.user)
    for message in unread_messages:
        MessageStatus.objects.update_or_create(
            message=message,
            user=request.user,
            defaults={'status': MessageStatus.READ},
        )
    return Response({'message': 'Conversation marked as read'})


@api_view(['POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def reaction(request, conversation_id, message_id):
    conversation = _conversation_for_user(request.user, conversation_id)
    message = get_object_or_404(Message, id=message_id, conversation=conversation)
    emoji = (request.data.get('emoji') or '').strip()
    if not emoji:
        return Response({'error': 'emoji is required'}, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'POST':
        Reaction.objects.get_or_create(message=message, user=request.user, emoji=emoji)
        return Response({'message': 'Reaction added'})

    Reaction.objects.filter(message=message, user=request.user, emoji=emoji).delete()
    return Response({'message': 'Reaction removed'})
