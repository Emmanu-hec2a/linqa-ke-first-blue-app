"""
Story serializers.
"""

from rest_framework import serializers

from apps.stories.models import Story, StoryView
from apps.users.serializers import UserSerializer


class StorySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    views_count = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = ('id', 'user', 'media_url', 'caption', 'created_at', 'expires_at', 'views_count')

    def get_views_count(self, obj):
        return obj.views.count()


class StoryCreateSerializer(serializers.Serializer):
    media_file = serializers.FileField(required=False)
    media_url = serializers.URLField(required=False)
    caption = serializers.CharField(max_length=300, required=False, allow_blank=True)

    def validate(self, attrs):
        if not attrs.get('media_file') and not attrs.get('media_url'):
            raise serializers.ValidationError('media_file or media_url is required')
        return attrs


class StoryViewSerializer(serializers.ModelSerializer):
    viewer = UserSerializer(read_only=True)

    class Meta:
        model = StoryView
        fields = ('viewer', 'viewed_at')
