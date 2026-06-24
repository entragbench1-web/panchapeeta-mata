from rest_framework import serializers
from .models import Devotee


class DevoteeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Devotee
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'donation_total', 'visit_count']
