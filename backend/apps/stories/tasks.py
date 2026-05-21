from celery import shared_task
from .models import Story, StoryView
from django.contrib.auth import get_user_model

@shared_task
def record_story_view(story_id, viewer_id):
    """Async task to record a story view"""
    StoryView.objects.get_or_create(story_id=story_id, viewer_id=viewer_id)
