from rest_framework import serializers
from accounts.models import User


class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField(trim_whitespace=True, max_length=8192)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("user_id", "full_name", "email", "phone", "role", "city", "is_active", "created_at")
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120, trim_whitespace=True)
    email = serializers.EmailField(max_length=191)
    password = serializers.CharField(min_length=8, max_length=128, write_only=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    role = serializers.ChoiceField(choices=("customer", "organizer"), default="customer")
    organization_name = serializers.CharField(max_length=150, required=False, allow_blank=False)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs["role"] == "organizer" and not attrs.get("organization_name"):
            raise serializers.ValidationError({"organization_name": "This field is required for organizer accounts."})
        return attrs


class PasswordLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
