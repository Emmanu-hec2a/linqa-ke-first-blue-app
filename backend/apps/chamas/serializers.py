from rest_framework import serializers
from django.db import models
from .models import Chama, Contribution, Payout, ChamaInvite
from apps.users.serializers import UserSerializer

class ChamaSerializer(serializers.ModelSerializer):
    creator = UserSerializer(read_only=True)
    members_count = serializers.SerializerMethodField()

    class Meta:
        model = Chama
        fields = (
            'id', 'name', 'description', 'creator', 
            'target_amount', 'contribution_amount', 
            'frequency', 'members_count', 'created_at'
        )

    def get_members_count(self, obj):
        # Use annotated value if present to avoid N+1
        return getattr(obj, 'members_count_annotated', obj.members.count())

class ContributionSerializer(serializers.ModelSerializer):
    member_name = serializers.ReadOnlyField(source='member.name')

    class Meta:
        model = Contribution
        fields = ('id', 'member_name', 'amount', 'created_at')

class PayoutSerializer(serializers.ModelSerializer):
    member_name = serializers.ReadOnlyField(source='member.name')
    chama_name = serializers.ReadOnlyField(source='chama.name')

    class Meta:
        model = Payout
        fields = ('id', 'member_name', 'chama_name', 'amount', 'scheduled_date', 'status', 'paid_at')

class ChamaInviteSerializer(serializers.ModelSerializer):
    chama_name = serializers.ReadOnlyField(source='chama.name')
    invited_by_name = serializers.ReadOnlyField(source='invited_by.name')

    class Meta:
        model = ChamaInvite
        fields = ('id', 'chama_name', 'invited_by_name', 'status', 'created_at', 'invite_code')

class GroupGoalSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    chama_name = serializers.CharField(source='name')
    target_amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    current_amount = serializers.SerializerMethodField()
    personal_contribution_target = serializers.DecimalField(source='contribution_amount', max_digits=12, decimal_places=2)
    personal_amount_contributed = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField()

    def get_current_amount(self, obj):
        return obj.contributions.aggregate(total=models.Sum('amount'))['total'] or 0

    def get_personal_amount_contributed(self, obj):
        user = self.context['request'].user
        return obj.contributions.filter(member=user).aggregate(total=models.Sum('amount'))['total'] or 0
