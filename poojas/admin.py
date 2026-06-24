from django.contrib import admin
from .models import Pooja


@admin.register(Pooja)
class PoojaAdmin(admin.ModelAdmin):
    list_display = ('name', 'date', 'time', 'scheduled_time', 'status')
    list_filter = ('time', 'status', 'date')
    search_fields = ('name', 'notes')
    ordering = ('-date', 'scheduled_time')
    filter_horizontal = ('assigned_priests',)
