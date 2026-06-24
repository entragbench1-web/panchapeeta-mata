from django.contrib import admin
from .models import Room, RoomBooking


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ('room_number', 'name', 'type', 'capacity', 'price_per_night', 'status', 'floor', 'block')
    list_filter = ('type', 'status', 'floor', 'block')
    search_fields = ('room_number', 'name', 'description')
    ordering = ('room_number',)
    readonly_fields = ('created_at',)


@admin.register(RoomBooking)
class RoomBookingAdmin(admin.ModelAdmin):
    list_display = ('room_number', 'guest_name', 'guest_mobile', 'check_in', 'check_out', 'total_amount', 'status', 'payment_status')
    list_filter = ('status', 'payment_status')
    search_fields = ('guest_name', 'guest_mobile', 'guest_email', 'room_number')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'room_number', 'room_name')
