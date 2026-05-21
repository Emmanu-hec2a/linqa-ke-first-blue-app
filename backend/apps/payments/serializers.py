from rest_framework import serializers
from .models import Wallet, EscrowHold, MpesaTransaction

class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = ('id', 'balance', 'updated_at')

class EscrowHoldSerializer(serializers.ModelSerializer):
    receiver_name = serializers.ReadOnlyField(source='receiver.name')

    class Meta:
        model = EscrowHold
        fields = ('id', 'receiver_name', 'amount', 'description', 'status', 'created_at')

class MpesaTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MpesaTransaction
        fields = ('id', 'amount', 'status', 'created_at', 'note')
