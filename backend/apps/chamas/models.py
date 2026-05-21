from django.db import models
from django.conf import settings
from uuid import uuid4

class Chama(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    creator = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='created_chamas', on_delete=models.CASCADE)
    target_amount = models.DecimalField(max_digits=12, decimal_places=2)
    contribution_amount = models.DecimalField(max_digits=12, decimal_places=2)
    frequency = models.CharField(max_length=20, default='monthly') # monthly, weekly
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='joined_chamas')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Contribution(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    chama = models.ForeignKey(Chama, related_name='contributions', on_delete=models.CASCADE)
    member = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

class Payout(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('upcoming', 'Upcoming'),
    )
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    chama = models.ForeignKey(Chama, related_name='payouts', on_delete=models.CASCADE)
    member = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    scheduled_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='upcoming')
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['scheduled_date']

class ChamaInvite(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined'),
    )
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    chama = models.ForeignKey(Chama, related_name='invites', on_delete=models.CASCADE)
    invited_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='sent_invites', on_delete=models.CASCADE)
    phone = models.CharField(max_length=20) # User's phone number
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    invite_code = models.CharField(max_length=10, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
