from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

# Vai trò người dùng trong hệ thống
class RoleChoices(models.TextChoices):
    CUSTOMER = 'CUSTOMER', 'CUSTOMER'
    ADMIN = 'ADMIN', 'ADMIN'

# Trạng thái tài khoản người dùng
class StatusChoices(models.TextChoices):
    ACTIVE = 'ACTIVE', 'ACTIVE'
    INACTIVE = 'INACTIVE', 'INACTIVE'
    BLOCKED = 'BLOCKED', 'BLOCKED'

# Manager tùy chỉnh để tạo user thường và superuser bằng email
class UserManager(BaseUserManager):
    def create_user(self, email, name, password=None, role=RoleChoices.CUSTOMER, **extra_fields):
        if not email:
            raise ValueError('Email là bắt buộc')
        if not name:
            raise ValueError('Tên người dùng là bắt buộc')

        email = self.normalize_email(email)
        status_val = extra_fields.pop('status', StatusChoices.ACTIVE)
        
        user = self.model(
            email=email,
            name=name,
            role=role,
            status=status_val,
            **extra_fields
        )
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()

        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)

        user = self.create_user(
            email=email,
            name=name,
            password=password,
            role=RoleChoices.ADMIN,
            **extra_fields
        )
        return user

# Model người dùng tùy chỉnh, dùng email làm định danh đăng nhập chính
class User(AbstractBaseUser, PermissionsMixin):
    id = models.BigAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    email = models.EmailField(max_length=255, unique=True)
    phone = models.CharField(max_length=20, blank=True, default='')
    avatar_url = models.TextField(blank=True, default='')
    is_email_verified = models.BooleanField(default=False)
    role = models.CharField(
        max_length=20,
        choices=RoleChoices.choices,
        default=RoleChoices.CUSTOMER
    )
    status = models.CharField(
        max_length=20,
        choices=StatusChoices.choices,
        default=StatusChoices.ACTIVE
    )
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        indexes = [
            models.Index(fields=['email'], name='idx_users_email'),
            models.Index(fields=['role'], name='idx_users_role'),
        ]

    def __str__(self):
        return f"{self.name} ({self.email}) [{self.role}]"

    # Tự động bật quyền truy cập trang Admin nếu vai trò là ADMIN
    def save(self, *args, **kwargs):
        if self.role == RoleChoices.ADMIN:
            self.is_staff = True
        super().save(*args, **kwargs)


# Lưu lịch sử đăng nhập thành công để theo dõi bảo mật tài khoản
class LoginHistory(models.Model):
    """Records successful sign-in events for account security review."""

    id = models.BigAutoField(primary_key=True)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='login_history',
        db_column='user_id',
    )
    provider = models.CharField(max_length=20, default='EMAIL')
    ip_address = models.CharField(max_length=45, blank=True, default='')
    user_agent = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'login_history'
        verbose_name = 'Login History'
        verbose_name_plural = 'Login Histories'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at'], name='idx_login_hist_user_time'),
        ]

    def __str__(self):
        return f"{self.user.email} [{self.provider}] @ {self.created_at}"
