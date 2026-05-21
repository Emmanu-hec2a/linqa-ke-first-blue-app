"""
Utility functions for Mazungumzo backend
"""

import uuid
from datetime import datetime, timedelta
from django.utils import timezone


def generate_otp() -> str:
    """Generate 6-digit OTP"""
    import random
    return ''.join(str(random.randint(0, 9)) for _ in range(6))


def get_otp_expiry() -> datetime:
    """Get OTP expiry time (5 minutes from now)"""
    return timezone.now() + timedelta(minutes=5)


def get_story_expiry() -> datetime:
    """Get story expiry time (24 hours from now)"""
    return timezone.now() + timedelta(hours=24)


def generate_uuid() -> str:
    """Generate UUID4 string"""
    return str(uuid.uuid4())


def format_e164_phone(phone: str) -> str:
    """
    Normalize phone number to E.164 format (+254712345678)
    """
    import phonenumbers
    try:
        parsed = phonenumbers.parse(phone, 'KE')
        return phonenumbers.format_number(parsed, phonenumbers.PhoneNumberFormat.E164)
    except phonenumbers.NumberParseException:
        return phone

def format_relative_time(dt: datetime) -> str:
    """Format datetime to relative string (e.g. '10 mins ago')"""
    from django.utils import timezone
    now = timezone.now()
    diff = now - dt

    if diff.days > 0:
        if diff.days == 1: return "Yesterday"
        if diff.days < 7: return f"{diff.days} days ago"
        return dt.strftime("%b %d")
    
    seconds = diff.seconds
    if seconds < 60: return "Just now"
    if seconds < 3600: return f"{seconds // 60} mins ago"
    return f"{seconds // 3600}h ago"

def invalidate_cache(*keys):
    """Helper to delete multiple cache keys"""
    from django.core.cache import cache
    cache.delete_many(keys)
