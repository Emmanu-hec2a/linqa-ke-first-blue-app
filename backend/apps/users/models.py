"""
Users app models
"""

from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from uuid import uuid4


class UserManager(BaseUserManager):
    """Custom user manager using phone as identifier"""

    def create_user(self, phone, password=None, **extra_fields):
        if not phone:
            raise ValueError('Phone number is required')
        user = self.model(phone=phone, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True')
        return self.create_user(phone, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """User model with phone-based auth"""

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    phone = models.CharField(max_length=20, unique=True)  # E.164: +254712345678
    name = models.CharField(max_length=100)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    status_text = models.CharField(max_length=140, default='Available')
    is_online = models.BooleanField(default=False)
    last_seen = models.DateTimeField(null=True, blank=True)
    fcm_token = models.CharField(max_length=255, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    firebase_uid = models.CharField(max_length=128, blank=True, null=True, unique=True)
    estate = models.ForeignKey('neighborhood.Estate', null=True, blank=True, on_delete=models.SET_NULL, related_name='residents')
    
    # Safety settings
    scam_guard_enabled = models.BooleanField(default=True)
    media_privacy_enabled = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = ['name']

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} ({self.phone})'


class OTP(models.Model):
    """One-Time Password for phone authentication"""

    phone = models.CharField(max_length=20)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()  # created_at + 5 minutes
    is_used = models.BooleanField(default=False)
    attempts = models.IntegerField(default=0)  # max 3 attempts

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'OTP for {self.phone}'


class Contact(models.Model):
    """User's contact list"""

    owner = models.ForeignKey(User, related_name='contacts', on_delete=models.CASCADE)
    contact_user = models.ForeignKey(
        User, related_name='contact_of', on_delete=models.CASCADE
    )
    nickname = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('owner', 'contact_user')
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.owner.name} → {self.contact_user.name}'


class BlockedUser(models.Model):
    """User block list"""

    blocker = models.ForeignKey(User, related_name='blocked', on_delete=models.CASCADE)
    blocked = models.ForeignKey(User, related_name='blocked_by', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('blocker', 'blocked')
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.blocker.name} blocked {self.blocked.name}'


class SafetyReport(models.Model):
    """Report fraud or suspicious activity"""
    REPORT_TYPES = (
        ('scam', 'Scam/Fraud'),
        ('impersonation', 'Impersonation'),
        ('harassment', 'Harassment'),
        ('other', 'Other'),
    )

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    reporter = models.ForeignKey(User, related_name='reports_made', on_delete=models.CASCADE)
    reported_phone = models.CharField(max_length=20)
    type = models.CharField(max_length=20, choices=REPORT_TYPES)
    details = models.TextField()
    is_reviewed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Report on {self.reported_phone} by {self.reporter.name}'
