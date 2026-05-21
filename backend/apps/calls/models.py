"""
Calls app models
"""

from django.db import models
from django.contrib.auth import get_user_model
from uuid import uuid4

User = get_user_model()


class Call(models.Model):
    """Voice/Video call record"""

    VOICE = 'voice'
    VIDEO = 'video'
    OUTGOING = 'outgoing'
    INCOMING = 'incoming'
    MISSED = 'missed'
    DECLINED = 'declined'

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    caller = models.ForeignKey(User, related_name='calls_made', on_delete=models.CASCADE)
    receiver = models.ForeignKey(
        User, related_name='calls_received', on_delete=models.CASCADE
    )
    type = models.CharField(max_length=5, choices=[(VOICE, 'Voice'), (VIDEO, 'Video')])
    status = models.CharField(max_length=10)  # outgoing, incoming, missed, declined, etc
    started_at = models.DateTimeField(auto_now_add=True)
    answered_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-started_at']

    @property
    def duration_seconds(self):
        if self.answered_at and self.ended_at:
            return int((self.ended_at - self.answered_at).total_seconds())
        return 0

    def __str__(self):
        return f'{self.caller.name} → {self.receiver.name} ({self.type})'
