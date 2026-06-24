from rest_framework import serializers
from .models import Seva, SevaBooking


class SevaFamilyMemberSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    gothra = serializers.CharField(max_length=100, required=False, allow_blank=True)
    raashi = serializers.CharField(max_length=100, required=False, allow_blank=True)
    nakshatra = serializers.CharField(max_length=100, required=False, allow_blank=True)


class SevaSerializer(serializers.ModelSerializer):
    isActive = serializers.BooleanField(source='is_active', required=False)

    class Meta:
        model = Seva
        fields = '__all__'
        read_only_fields = ['id']


class SevaBookingSerializer(serializers.ModelSerializer):
    family_members = SevaFamilyMemberSerializer(many=True, required=False)

    class Meta:
        model = SevaBooking
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'seva_name']

    def create(self, validated_data):
        seva = validated_data.get('seva')
        validated_data['seva_name'] = seva.name
        return super().create(validated_data)
