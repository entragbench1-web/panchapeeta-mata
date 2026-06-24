from django.contrib import admin
from .models import Donation


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ('devotee_name', 'amount', 'type', 'payment_method', 'receipt_number', 'created_at')
    list_filter = ('type', 'payment_method')
    search_fields = ('devotee_name', 'receipt_number', 'notes')
    ordering = ('-created_at',)
    readonly_fields = ('created_at',)
