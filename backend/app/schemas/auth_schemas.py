import re
from rest_framework import serializers
from app.models import User, RoleChoices, LoginHistory


# Schema đăng ký tài khoản mới (luôn gán mặc định vai trò CUSTOMER)
class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255, required=True)
    email = serializers.EmailField(max_length=255, required=True)
    password = serializers.CharField(max_length=128, min_length=8, write_only=True, required=True)

    # Kiểm tra trùng email (chuẩn hóa chữ thường và bỏ khoảng trắng)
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


# Schema dữ liệu đăng nhập bằng email/mật khẩu
class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)
    remember_me = serializers.BooleanField(required=False, default=True)


# Schema trả về thông tin hồ sơ người dùng (ẩn các trường nhạy cảm)
class UserResponseSerializer(serializers.ModelSerializer):
    has_password = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'name',
            'email',
            'phone',
            'avatar_url',
            'is_email_verified',
            'has_password',
            'role',
            'status',
            'created_at',
        ]
        read_only_fields = fields

    def get_has_password(self, obj):
        return obj.has_usable_password()


# Schema cập nhật thông tin cá nhân kèm kiểm tra định dạng SĐT và ảnh đại diện
class ProfileUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255, min_length=2, required=False)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    avatar_url = serializers.CharField(required=False, allow_blank=True)

    def validate_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Họ và tên phải có ít nhất 2 ký tự.")
        return cleaned

    def validate_phone(self, value):
        cleaned = (value or '').strip()
        if cleaned and not re.match(r'^(\+?84|0)\d{8,10}$', cleaned):
            raise serializers.ValidationError("Số điện thoại không đúng định dạng (VD: 0912345678).")
        return cleaned

    def validate_avatar_url(self, value):
        cleaned = (value or '').strip()
        if not cleaned:
            return ''
        if len(cleaned) > 600000:
            raise serializers.ValidationError("Ảnh đại diện vượt quá dung lượng cho phép.")
        if not (
            cleaned.startswith('http://')
            or cleaned.startswith('https://')
            or re.match(r'^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$', cleaned)
        ):
            raise serializers.ValidationError("Định dạng ảnh đại diện không hợp lệ.")
        return cleaned


# Schema đổi mật khẩu cho người dùng đã đăng nhập
class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=False, allow_blank=True, write_only=True, default='')
    new_password = serializers.CharField(max_length=128, min_length=8, write_only=True, required=True)


# Schema yêu cầu gửi email đặt lại mật khẩu
class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)


# Schema đặt lại mật khẩu mới bằng uid và token xác thực
class ResetPasswordSerializer(serializers.Serializer):
    uid = serializers.CharField(required=True)
    token = serializers.CharField(required=True)
    new_password = serializers.CharField(max_length=128, min_length=8, write_only=True, required=True)


# Schema xác thực địa chỉ email qua uid và token
class VerifyEmailSerializer(serializers.Serializer):
    uid = serializers.CharField(required=True)
    token = serializers.CharField(required=True)


# Schema hiển thị lịch sử đăng nhập của tài khoản
class LoginHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = LoginHistory
        fields = ['id', 'provider', 'ip_address', 'user_agent', 'created_at']
        read_only_fields = fields
