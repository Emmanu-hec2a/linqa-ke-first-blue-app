"""
Chat serializers
"""

from rest_framework import serializers
from apps.chats.models import Conversation, Message, MessageStatus, Reaction
from apps.users.serializers import UserSerializer


class ConversationSerializer(serializers.ModelSerializer):
    """Conversation list serializer - Optimized"""

    last_message = serializers.SerializerMethodField()
    unread_count = serializers.IntegerField(read_only=True)
    members_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Conversation
        fields = (
            'id',
            'type',
            'name',
            'avatar',
            'last_message',
            'unread_count',
            'members_count',
            'created_at',
        )

    def get_last_message(self, obj):
        # Accessing prefetched messages via to_attr if available
        messages = getattr(obj, 'prefetched_messages', [])
        if messages:
            message = messages[0]
            return {
                'id': str(message.id),
                'sender': message.sender.name,
                'text': message.text[:50] if message.text else f'[{message.type}]',
                'type': message.type,
                'timestamp': message.created_at.isoformat(),
            }
        return None


class ReactionSerializer(serializers.ModelSerializer):
    """Reaction serializer"""

    user_id = serializers.CharField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.name', read_only=True)

    class Meta:
        model = Reaction
        fields = ('id', 'emoji', 'user_id', 'username', 'created_at')


class MessageStatusSerializer(serializers.ModelSerializer):
    """Message status serializer"""

    user_id = serializers.CharField(source='user.id', read_only=True)

    class Meta:
        model = MessageStatus
        fields = ('user_id', 'status', 'timestamp')


class MessageSerializer(serializers.ModelSerializer):
    """Message serializer"""

    sender = UserSerializer(read_only=True)
    reactions = ReactionSerializer(many=True, read_only=True)
    statuses = MessageStatusSerializer(many=True, read_only=True)
    reply_to = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Message
        fields = (
            'id',
            'sender',
            'type',
            'text',
            'media_url',
            'media_size',
            'reply_to',
            'is_deleted',
            'reactions',
            'statuses',
            'created_at',
            'edited_at',
        )
        read_only_fields = (
            'id',
            'sender',
            'reactions',
            'statuses',
            'created_at',
            'edited_at',
        )


class MessageCreateSerializer(serializers.Serializer):
    """Create message serializer"""

    TEXT = 'text'
    IMAGE = 'image'
    VOICE = 'voice'
    VIDEO = 'video'
    MPESA = 'mpesa'

    TYPE_CHOICES = [
        (TEXT, 'Text'),
        (IMAGE, 'Image'),
        (VOICE, 'Voice'),
        (VIDEO, 'Video'),
        (MPESA, 'MPESA'),
    ]

    type = serializers.ChoiceField(choices=TYPE_CHOICES, default=TEXT)
    text = serializers.CharField(required=False, allow_blank=True)
    media_file = serializers.FileField(required=False)
    reply_to = serializers.UUIDField(required=False, allow_null=True)


class ConversationDetailSerializer(serializers.ModelSerializer):
    """Conversation detail with members"""

    members = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ('id', 'type', 'name', 'avatar', 'members', 'created_at')

    def get_members(self, obj):
        members = obj.members.select_related('user').values_list(
            'user__id', 'user__name', 'user__avatar', 'user__is_online'
        )
        return [
            {'id': str(m[0]), 'name': m[1], 'avatar': m[2], 'is_online': m[3]}
            for m in members
        ]
