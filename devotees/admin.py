from django.contrib import admin
from .models import Devotee


@admin.register(Devotee)
class DevoteeAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'mobile', 'gender', 'is_volunteer', 'donation_total', 'visit_count', 'created_at')
    list_filter = ('gender', 'is_volunteer', 'gothra')
    search_fields = ('name', 'email', 'mobile', 'gothra', 'nakshatra')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'donation_total', 'visit_count')
