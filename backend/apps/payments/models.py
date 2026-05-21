"""
Payments app models
"""

from django.db import models
from django.contrib.auth import get_user_model
from uuid import uuid4

User = get_user_model()


class MpesaTransaction(models.Model):
    """M-PESA payment record"""

    PENDING = 'pending'
    CONFIRMED = 'confirmed'
    FAILED = 'failed'

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    message = models.OneToOneField('chats.Message', on_delete=models.CASCADE)
    sender = models.ForeignKey(User, related_name='sent_payments', on_delete=models.CASCADE)
    receiver = models.ForeignKey(
        User, related_name='received_payments', on_delete=models.CASCADE
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    note = models.CharField(max_length=200, blank=True)
    status = models.CharField(
        max_length=10,
        default=PENDING,
        choices=[(PENDING, 'Pending'), (CONFIRMED, 'Confirmed'), (FAILED, 'Failed')],
    )
    deeplink_url = models.CharField(max_length=300)  # mpesa:// deeplink
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'KES {self.amount} from {self.sender.name} to {self.receiver.name}'


class Wallet(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    user = models.OneToOneField(User, related_name='wallet', on_delete=models.CASCADE)
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.name}'s Wallet"


class EscrowHold(models.Model):
    STATUS_CHOICES = (
        ('held', 'Held'),
        ('released', 'Released'),
        ('refunded', 'Refunded'),
    )
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    sender = models.ForeignKey(User, related_name='escrow_holds', on_delete=models.CASCADE)
    receiver = models.ForeignKey(User, related_name='escrow_receivables', on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.CharField(max_length=255)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='held')
    created_at = models.DateTimeField(auto_now_add=True)
    released_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'KES {self.amount} from {self.sender.name} to {self.receiver.name}'
