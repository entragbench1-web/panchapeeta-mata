from django.contrib import admin
from .models import MediaPost


@admin.register(MediaPost)
class MediaPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'is_live', 'likes', 'location', 'created_at')
    list_filter = ('category', 'is_live')
    search_fields = ('title', 'description', 'location')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'likes')
