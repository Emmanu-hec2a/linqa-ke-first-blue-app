from rest_framework import serializers
from django.db import models
from django.utils import timezone
from .models import Estate, Notice, Poll, PollOption, ServicePro, GatePass, SOSAlert, PollVote
from apps.users.serializers import UserSerializer
from core.utils import format_relative_time

class EstateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Estate
        fields = ('id', 'name', 'location')

class PollOptionSerializer(serializers.ModelSerializer):
    percent = serializers.SerializerMethodField()
    votedByMe = serializers.SerializerMethodField()

    class Meta:
        model = PollOption
        fields = ('id', 'text', 'votes_count', 'percent', 'votedByMe')

    def get_percent(self, obj):
        total = obj.poll.votes.count()
        if total == 0: return 0
        return round((obj.votes_count / total) * 100)

    def get_votedByMe(self, obj):
        user = self.context.get('request').user
        if not user or user.is_anonymous: return False
        return PollVote.objects.filter(option=obj, user=user).exists()

class PollSerializer(serializers.ModelSerializer):
    options = PollOptionSerializer(many=True, read_only=True)
    creator = UserSerializer(read_only=True)
    totalVotes = serializers.IntegerField(source='votes.count', read_only=True)
    timeLeft = serializers.SerializerMethodField()

    class Meta:
        model = Poll
        fields = ('id', 'creator', 'question', 'options', 'totalVotes', 'timeLeft', 'created_at')

    def get_timeLeft(self, obj):
        diff = obj.expires_at - timezone.now()
        if diff.days > 0: return f"{diff.days} days"
        if diff.seconds > 3600: return f"{diff.seconds // 3600} hours"
        return "Closing soon"

class NoticeSerializer(serializers.ModelSerializer):
    author_name = serializers.ReadOnlyField(source='author.name')
    user = serializers.ReadOnlyField(source='author.name') # For frontend compat
    time = serializers.SerializerMethodField()

    class Meta:
        model = Notice
        fields = ('id', 'author_name', 'user', 'title', 'body', 'type', 'time', 'created_at')

    def get_time(self, obj):
        return format_relative_time(obj.created_at)

class ServiceProSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServicePro
        fields = ('id', 'name', 'category', 'phone', 'is_vetted')

class GatePassSerializer(serializers.ModelSerializer):
    class Meta:
        model = GatePass
        fields = ('id', 'visitor_name', 'code', 'expires_at', 'created_at')
        read_only_fields = ('id', 'code', 'expires_at', 'created_at')
