from django.contrib import admin
from .models import Estate, Notice, Poll, PollOption, ServicePro, GatePass, SOSAlert

@admin.register(Estate)
class EstateAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'created_at')

@admin.register(Notice)
class NoticeAdmin(admin.ModelAdmin):
    list_display = ('title', 'estate', 'author', 'type', 'created_at')
    list_filter = ('type', 'estate')

class PollOptionInline(admin.TabularInline):
    model = PollOption
    extra = 2

@admin.register(Poll)
class PollAdmin(admin.ModelAdmin):
    list_display = ('question', 'estate', 'creator', 'expires_at')
    inlines = [PollOptionInline]

@admin.register(ServicePro)
class ServiceProAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'estate', 'is_vetted')
    list_filter = ('category', 'estate', 'is_vetted')

@admin.register(GatePass)
class GatePassAdmin(admin.ModelAdmin):
    list_display = ('code', 'user', 'visitor_name', 'estate', 'expires_at')
    search_fields = ('code', 'visitor_name', 'user__phone')

@admin.register(SOSAlert)
class SOSAlertAdmin(admin.ModelAdmin):
    list_display = ('user', 'estate', 'created_at', 'is_resolved')
    list_filter = ('is_resolved', 'estate')
