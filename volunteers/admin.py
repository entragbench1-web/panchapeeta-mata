from django.contrib import admin
from .models import Volunteer


@admin.register(Volunteer)
class VolunteerAdmin(admin.ModelAdmin):
    list_display = ('name', 'department', 'is_active', 'attendance_count', 'joined_at')
    list_filter = ('department', 'is_active')
    search_fields = ('name', 'department')
    ordering = ('-joined_at',)
    readonly_fields = ('joined_at', 'attendance_count')
