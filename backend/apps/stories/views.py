"""
Story API views.
"""

from django.core.files.storage import default_storage
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.stories.models import Story, StoryView
from apps.stories.serializers import StoryCreateSerializer, StorySerializer, StoryViewSerializer
from core.utils import get_story_expiry


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def stories(request):
    """List active stories or create a story."""
    from django.core.cache import cache
    
    if request.method == 'GET':
        cache_key = f"user_stories:{request.user.id}"
        cached_data = cache.get(cache_key)
        if cached_data:
            return Response({'data': cached_data})

        from core.pagination import FeedCursorPagination
        queryset = (
            Story.objects.filter(expires_at__gt=timezone.now())
            .select_related('user')
            .only('id', 'media_url', 'caption', 'created_at', 'expires_at', 'user__id', 'user__name', 'user__avatar')
            .order_by('-created_at')
        )
        
        paginator = FeedCursorPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = StorySerializer(page, many=True)
        response = paginator.get_paginated_response(serializer.data)
        
        # Cache the paginated response data (simplified)
        cache.set(cache_key, response.data, 30)
        return response

    serializer = StoryCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    media_url = data.get('media_url', '')

    if data.get('media_file'):
        media_file = data['media_file']
        saved_path = default_storage.save(f'stories/{request.user.id}/{media_file.name}', media_file)
        media_url = default_storage.url(saved_path)

    story = Story.objects.create(
        user=request.user,
        media_url=media_url,
        caption=data.get('caption', ''),
        expires_at=get_story_expiry(),
    )
    
    # Invalidate story caches for contacts (simplified invalidation)
    from django.core.cache import cache
    # In a real app, you'd only invalidate for contacts. For now, clear current user's at least.
    cache.delete(f"user_stories:{request.user.id}")

    return Response({'data': StorySerializer(story).data}, status=status.HTTP_201_CREATED)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def story_detail(request, story_id):
    """Retrieve or delete a story."""
    try:
        story = Story.objects.select_related('user').get(id=story_id, expires_at__gt=timezone.now())
    except Story.DoesNotExist:
        return Response({'error': 'Story not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        if story.user != request.user:
            from apps.stories.tasks import record_story_view
            record_story_view.delay(story.id, request.user.id)
        return Response({'data': StorySerializer(story).data})

    if story.user != request.user:
        return Response({'error': 'Only the owner can delete this story'}, status=status.HTTP_403_FORBIDDEN)
    story.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def story_views(request, story_id):
    """List viewers for one of the user's stories."""
    try:
        story = Story.objects.get(id=story_id, user=request.user)
    except Story.DoesNotExist:
        return Response({'error': 'Story not found'}, status=status.HTTP_404_NOT_FOUND)

    views = StoryView.objects.filter(story=story).select_related('viewer')
    return Response({'data': StoryViewSerializer(views, many=True).data})
