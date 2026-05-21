from django.contrib import admin
from .models import Chama, Contribution, Payout, ChamaInvite

@admin.register(Chama)
class ChamaAdmin(admin.ModelAdmin):
    list_display = ('name', 'creator', 'target_amount', 'contribution_amount', 'frequency', 'created_at')
    filter_horizontal = ('members',)

@admin.register(Contribution)
class ContributionAdmin(admin.ModelAdmin):
    list_display = ('chama', 'member', 'amount', 'created_at')
    list_filter = ('chama', 'created_at')

@admin.register(Payout)
class PayoutAdmin(admin.ModelAdmin):
    list_display = ('chama', 'member', 'amount', 'scheduled_date', 'status', 'paid_at')
    list_filter = ('chama', 'status', 'scheduled_date')

@admin.register(ChamaInvite)
class ChamaInviteAdmin(admin.ModelAdmin):
    list_display = ('chama', 'invited_by', 'phone', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('phone', 'invite_code')
