from rest_framework import serializers
from .models import Volunteer


class VolunteerSerializer(serializers.ModelSerializer):
    devotee_email = serializers.CharField(source='devotee.email', read_only=True)

    class Meta:
        model = Volunteer
        fields = '__all__'
        read_only_fields = ['id', 'joined_at', 'attendance_count']
