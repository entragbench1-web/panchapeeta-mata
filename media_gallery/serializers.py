from rest_framework import serializers
from .models import MediaPost


class MediaPostSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.display_name', read_only=True)

    class Meta:
        model = MediaPost
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'created_by', 'likes']

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)
