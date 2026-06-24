from django.contrib import admin
from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'location', 'category', 'status', 'registered_count', 'created_at')
    list_filter = ('status', 'category')
    search_fields = ('title', 'description', 'location')
    ordering = ('-date',)
    readonly_fields = ('created_at', 'registered_count')
