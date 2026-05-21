from django.contrib import admin
from .models import Call


@admin.register(Call)
class CallAdmin(admin.ModelAdmin):
    list_display = ('id', 'caller', 'receiver', 'type', 'status', 'started_at')
    list_filter = ('type', 'status', 'started_at')
    search_fields = ('caller__phone', 'receiver__phone')
