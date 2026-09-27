from rest_framework import serializers
from app.models import User, RoleChoices

class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255, required=True)
    email = serializers.EmailField(max_length=255, required=True)
    password = serializers.CharField(max_length=128, min_length=6, write_only=True, required=True)

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("Email này đã được đăng ký tài khoản.")
        return email

    def create(self, validated_data):
        # Always enforce default role = CUSTOMER
        user = User.objects.create_user(
            email=validated_data['email'],
            name=validated_data['name'],
            password=validated_data['password'],
            role=RoleChoices.CUSTOMER
        )
        return user

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)

class UserResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'status', 'created_at']
        read_only_fields = ['id', 'name', 'email', 'role', 'status', 'created_at']
