from django.contrib import admin
from .models import User, OTP, Contact, BlockedUser, SafetyReport


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'is_online', 'scam_guard_enabled', 'created_at')
    search_fields = ('phone', 'name')
    list_filter = ('is_online', 'is_active', 'scam_guard_enabled', 'created_at')


@admin.register(OTP)
class OTPAdmin(admin.ModelAdmin):
    list_display = ('phone', 'code', 'is_used', 'created_at')
    search_fields = ('phone',)
    list_filter = ('is_used', 'created_at')


@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display = ('owner', 'contact_user', 'created_at')
    search_fields = ('owner__phone', 'contact_user__phone')


@admin.register(BlockedUser)
class BlockedUserAdmin(admin.ModelAdmin):
    list_display = ('blocker', 'blocked', 'created_at')
    search_fields = ('blocker__phone', 'blocked__phone')


@admin.register(SafetyReport)
class SafetyReportAdmin(admin.ModelAdmin):
    list_display = ('reported_phone', 'reporter', 'type', 'is_reviewed', 'created_at')
    list_filter = ('is_reviewed', 'type', 'created_at')
    search_fields = ('reported_phone', 'reporter__phone', 'details')
