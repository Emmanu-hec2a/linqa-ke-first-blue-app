"""
Call serializers.
"""

from rest_framework import serializers

from apps.calls.models import Call
from apps.users.serializers import UserSerializer


class CallSerializer(serializers.ModelSerializer):
    caller = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    duration_seconds = serializers.IntegerField(read_only=True)

    class Meta:
        model = Call
        fields = (
            'id',
            'caller',
            'receiver',
            'type',
            'status',
            'started_at',
            'answered_at',
            'ended_at',
            'duration_seconds',
        )


class CallCreateSerializer(serializers.Serializer):
    receiver_id = serializers.UUIDField()
    type = serializers.ChoiceField(choices=[Call.VOICE, Call.VIDEO])


class CallUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['answered', 'ended', Call.DECLINED, Call.MISSED])
