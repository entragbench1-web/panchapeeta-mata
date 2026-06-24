from django.contrib import admin
from .models import Complaint


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'type', 'status', 'priority', 'submitted_by', 'assigned_to', 'created_at')
    list_filter = ('category', 'type', 'status', 'priority')
    search_fields = ('title', 'description')
    ordering = ('-created_at',)
    readonly_fields = ('created_at',)
