"""
Stories app models
"""

from django.db import models
from django.contrib.auth import get_user_model
from uuid import uuid4

User = get_user_model()


class Story(models.Model):
    """User story (status)"""

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    user = models.ForeignKey(User, related_name='stories', on_delete=models.CASCADE)
    media_url = models.CharField(max_length=500)  # R2 URL
    caption = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()  # created_at + 24 hours

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.name} story'


class StoryView(models.Model):
    """Story view record"""

    story = models.ForeignKey(Story, related_name='views', on_delete=models.CASCADE)
    viewer = models.ForeignKey(User, on_delete=models.CASCADE)
    viewed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('story', 'viewer')

    def __str__(self):
        return f'{self.viewer.name} viewed {self.story.user.name}s story'
