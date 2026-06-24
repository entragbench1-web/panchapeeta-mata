from django.contrib import admin
from .models import Seva, SevaBooking


@admin.register(Seva)
class SevaAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'duration', 'max_bookings', 'is_active')
    list_filter = ('category', 'is_active')
    search_fields = ('name', 'description')
    ordering = ('name',)


@admin.register(SevaBooking)
class SevaBookingAdmin(admin.ModelAdmin):
    list_display = ('seva_name', 'devotee_name', 'date', 'slot', 'amount', 'status', 'payment_status', 'created_at')
    list_filter = ('status', 'payment_status', 'date')
    search_fields = ('seva_name', 'devotee_name', 'gothra')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'seva_name')
