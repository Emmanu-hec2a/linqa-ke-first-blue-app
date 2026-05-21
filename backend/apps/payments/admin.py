from django.contrib import admin
from .models import MpesaTransaction, Wallet, EscrowHold


@admin.register(MpesaTransaction)
class MpesaTransactionAdmin(admin.ModelAdmin):
    list_display = ('id', 'sender', 'receiver', 'amount', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('sender__phone', 'receiver__phone')


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = ('user', 'balance', 'updated_at')
    search_fields = ('user__name', 'user__phone')


@admin.register(EscrowHold)
class EscrowHoldAdmin(admin.ModelAdmin):
    list_display = ('sender', 'receiver', 'amount', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('sender__name', 'receiver__name', 'description')
