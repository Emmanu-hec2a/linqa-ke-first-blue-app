"""
Users app serializers
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model
from apps.users.models import OTP, Contact
import re

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """User profile serializer"""

    class Meta:
        model = User
        fields = (
            'id',
            'phone',
            'name',
            'avatar',
            'status_text',
            'is_online',
            'last_seen',
            'scam_guard_enabled',
            'media_privacy_enabled',
            'created_at',
        )
        read_only_fields = ('id', 'phone', 'is_online', 'last_seen', 'created_at')


class PhoneNumberField(serializers.CharField):
    """Custom field for phone number validation"""

    def to_internal_value(self, data):
        """Validate and normalize phone number to E.164 format"""
        from phonenumbers import parse, format_number, is_valid_number, PhoneNumberFormat
        from phonenumbers.phonenumberutil import NumberParseException

        try:
            parsed = parse(data, 'KE')
            if not is_valid_number(parsed):
                raise serializers.ValidationError('Invalid phone number')
            return format_number(parsed, PhoneNumberFormat.E164)
        except NumberParseException:
            raise serializers.ValidationError('Invalid phone number')


class RequestOTPSerializer(serializers.Serializer):
    """OTP request serializer"""

    phone = PhoneNumberField()


class VerifyOTPSerializer(serializers.Serializer):
    """OTP verification serializer"""

    phone = PhoneNumberField()
    code = serializers.CharField(max_length=6, min_length=6)

    def validate_code(self, value):
        if not value.isdigit():
            raise serializers.ValidationError('OTP must be 6 digits')
        return value


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Update user profile"""

    class Meta:
        model = User
        fields = ('name', 'avatar', 'status_text', 'scam_guard_enabled', 'media_privacy_enabled')


class ContactSerializer(serializers.ModelSerializer):
    """Contact serializer with nested user info"""

    contact_user = UserSerializer(read_only=True)

    class Meta:
        model = Contact
        fields = ('id', 'contact_user', 'nickname', 'created_at')
        read_only_fields = ('id', 'created_at')


class ContactAddSerializer(serializers.Serializer):
    """Add contact by phone number"""

    phone = PhoneNumberField()


class FCMTokenSerializer(serializers.Serializer):
    """FCM token update"""

    fcm_token = serializers.CharField(max_length=255)


class SafetyReportSerializer(serializers.ModelSerializer):
    """Fraud report serializer"""

    class Meta:
        from apps.users.models import SafetyReport
        model = SafetyReport
        fields = ('id', 'reported_phone', 'type', 'details', 'created_at')
        read_only_fields = ('id', 'created_at')
