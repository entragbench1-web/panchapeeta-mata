from django.contrib import admin
from .models import InventoryItem


@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'quantity', 'unit', 'min_stock', 'supplier', 'last_purchase_date', 'price_per_unit')
    list_filter = ('category',)
    search_fields = ('name', 'category', 'supplier')
    ordering = ('name',)
