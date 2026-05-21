"""
Chats app models
"""

from django.db import models
from django.contrib.auth import get_user_model
from uuid import uuid4

User = get_user_model()


class Conversation(models.Model):
    """Chat conversation (direct or group)"""

    DIRECT = 'direct'
    GROUP = 'group'
    TYPE_CHOICES = [(DIRECT, 'Direct'), (GROUP, 'Group')]

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default=DIRECT)
    name = models.CharField(max_length=100, blank=True)  # Groups only
    avatar = models.ImageField(upload_to='groups/', null=True, blank=True)
    created_by = models.ForeignKey(User, null=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name or f'Direct - {self.id}'


class ConversationMember(models.Model):
    """Conversation membership"""

    conversation = models.ForeignKey(
        Conversation, related_name='members', on_delete=models.CASCADE
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    joined_at = models.DateTimeField(auto_now_add=True)
    is_admin = models.BooleanField(default=False)
    last_read_at = models.DateTimeField(null=True, blank=True)
    is_muted = models.BooleanField(default=False)

    class Meta:
        unique_together = ('conversation', 'user')

    def __str__(self):
        return f'{self.user.name} in {self.conversation}'


class Message(models.Model):
    """Chat message"""

    TEXT = 'text'
    IMAGE = 'image'
    VOICE = 'voice'
    VIDEO = 'video'
    MPESA = 'mpesa'
    DELETED = 'deleted'
    TYPE_CHOICES = [
        (TEXT, 'Text'),
        (IMAGE, 'Image'),
        (VOICE, 'Voice'),
        (VIDEO, 'Video'),
        (MPESA, 'MPESA'),
        (DELETED, 'Deleted'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    conversation = models.ForeignKey(
        Conversation, related_name='messages', on_delete=models.CASCADE
    )
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default=TEXT)
    text = models.TextField(blank=True)
    media_url = models.CharField(max_length=500, blank=True)  # R2 URL
    media_size = models.IntegerField(null=True, blank=True)  # bytes
    reply_to = models.ForeignKey(
        'self', null=True, blank=True, on_delete=models.SET_NULL
    )
    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    edited_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.sender.name}: {self.text[:50]}'


class MessageStatus(models.Model):
    """Message delivery/read status"""

    DELIVERED = 'delivered'
    READ = 'read'

    message = models.ForeignKey(Message, related_name='statuses', on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(
        max_length=10, choices=[(DELIVERED, 'Delivered'), (READ, 'Read')]
    )
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('message', 'user')

    def __str__(self):
        return f'{self.status} by {self.user.name}'


class Reaction(models.Model):
    """Message reactions (emoji)"""

    message = models.ForeignKey(Message, related_name='reactions', on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    emoji = models.CharField(max_length=10)  # e.g. '❤️'
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('message', 'user', 'emoji')

    def __str__(self):
        return f'{self.user.name} {self.emoji} on message'
