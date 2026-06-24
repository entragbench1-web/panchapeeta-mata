from rest_framework import serializers
from .models import Room, RoomBooking


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'
        read_only_fields = ['id', 'created_at']


class RoomBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoomBooking
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'room_number', 'room_name']

    def validate(self, attrs):
        check_in = attrs.get('check_in')
        check_out = attrs.get('check_out')
        if check_in and check_out and check_out <= check_in:
            raise serializers.ValidationError({'check_out': 'Check-out must be after check-in.'})
        return attrs

    def create(self, validated_data):
        room = validated_data.get('room')
        validated_data['room_number'] = room.room_number
        validated_data['room_name'] = room.name
        return super().create(validated_data)
