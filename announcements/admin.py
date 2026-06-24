from django.contrib import admin
from .models import Announcement


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ('title', 'type', 'is_published', 'publish_at', 'expires_at', 'send_notification', 'created_at')
    list_filter = ('type', 'is_published', 'send_notification')
    search_fields = ('title', 'content')
    ordering = ('-publish_at',)
    readonly_fields = ('created_at',)
