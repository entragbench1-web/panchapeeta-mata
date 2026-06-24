from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'display_name', 'photo_url',
            'role', 'phone', 'created_at', 'is_active', 'email_verified',
        ]
        read_only_fields = ['id', 'created_at']

    @property
    def email_verified(self):
        return self.instance.is_active if self.instance else False


class UserDetailSerializer(serializers.ModelSerializer):
    email_verified = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'display_name', 'photo_url',
            'role', 'phone', 'created_at', 'is_active', 'email_verified',
            'last_login', 'date_joined',
        ]
        read_only_fields = ['id', 'created_at', 'last_login', 'date_joined']

    def get_email_verified(self, obj):
        return obj.is_active


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    full_name = serializers.CharField(write_only=True, required=False, default='')

    class Meta:
        model = User
        fields = ['email', 'password', 'full_name', 'phone', 'role']

    def create(self, validated_data):
        full_name = validated_data.pop('full_name', '')
        password = validated_data.pop('password')
        email = validated_data['email']
        # auto-generate username from email
        username = email.split('@')[0]
        base = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f'{base}{counter}'
            counter += 1
        user = User(
            username=username,
            display_name=full_name,
            **validated_data,
        )
        user.set_password(password)
        user.save()
        return user


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
    new_password2 = serializers.CharField(required=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({'new_password': 'New passwords do not match.'})
        return attrs
