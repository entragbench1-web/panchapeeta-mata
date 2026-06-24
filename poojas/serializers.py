from rest_framework import serializers
from .models import Pooja
from accounts.serializers import UserSerializer


class PoojaSerializer(serializers.ModelSerializer):
    assigned_priests_detail = UserSerializer(source='assigned_priests', many=True, read_only=True)

    class Meta:
        model = Pooja
        fields = '__all__'
        read_only_fields = ['id']
