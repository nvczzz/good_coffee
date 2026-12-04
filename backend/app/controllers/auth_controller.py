from datetime import timedelta
import json
import urllib.error
import urllib.parse
import urllib.request

from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator, default_token_generator
from django.core.mail import send_mail
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from app.models import User, RoleChoices, LoginHistory
from app.schemas import (
    RegisterSerializer,
    LoginSerializer,
    UserResponseSerializer,
    ProfileUpdateSerializer,
    ChangePasswordSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    VerifyEmailSerializer,
    LoginHistorySerializer,
)


# Bộ sinh token xác thực email gắn với trạng thái xác minh thay vì last_login
class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    """Token generator tied to verification state rather than last_login."""

    def _make_hash_value(self, user, timestamp):
        return f"{user.pk}{user.email}{user.is_email_verified}{timestamp}"


email_verification_token_generator = EmailVerificationTokenGenerator()


# Gom các lỗi validation từ serializer thành chuỗi thông báo
def _first_serializer_error(serializer):
    error_messages = []
    for field, errors in serializer.errors.items():
        error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
    return "; ".join(error_messages)


# Lấy địa chỉ IP thực của client (ưu tiên X-Forwarded-For nếu qua proxy)
def _get_client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
    if forwarded:
        return forwarded.split(',')[0].strip()[:45]
    return (request.META.get('REMOTE_ADDR') or '')[:45]


# Cập nhật thời điểm đăng nhập cuối và ghi nhận lịch sử đăng nhập
def _record_login_history(request, user, provider='EMAIL'):
    user.last_login = timezone.now()
    user.save(update_fields=['last_login'])
    LoginHistory.objects.create(
        user=user,
        provider=provider,
        ip_address=_get_client_ip(request),
        user_agent=(request.META.get('HTTP_USER_AGENT') or '')[:255],
    )


def _is_dev_console_email():
    return bool(getattr(settings, 'DEBUG', False)) and 'console' in getattr(settings, 'EMAIL_BACKEND', '')


# Gửi email chứa liên kết xác thực tài khoản tới người dùng
def _send_verification_email(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = email_verification_token_generator.make_token(user)
    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000').rstrip('/')
    verify_url = f"{frontend_url}/verify-email?uid={uid}&token={token}"
    subject = "[GOOD COFFEE] Xác thực địa chỉ email tài khoản"
    message = (
        f"Xin chào {user.name},\n\n"
        f"Cảm ơn bạn đã đăng ký tài khoản tại GOOD COFFEE.\n"
        f"Vui lòng nhấn vào liên kết dưới đây để xác thực email của bạn:\n{verify_url}\n\n"
        f"Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email."
    )
    send_mail(
        subject,
        message,
        getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@goodcoffee.local'),
        [user.email],
        fail_silently=False,
    )
    return verify_url


# Gửi email chứa liên kết đặt lại mật khẩu tới người dùng
def _send_password_reset_email(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000').rstrip('/')
    reset_url = f"{frontend_url}/reset-password?uid={uid}&token={token}"
    subject = "[GOOD COFFEE] Đặt lại mật khẩu tài khoản"
    message = (
        f"Xin chào {user.name},\n\n"
        f"Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản GOOD COFFEE của bạn.\n"
        f"Nhấn vào liên kết sau để đặt lại mật khẩu:\n{reset_url}\n\n"
        f"Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này."
    )
    send_mail(
        subject,
        message,
        getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@goodcoffee.local'),
        [user.email],
        fail_silently=False,
    )
    return reset_url


# Giải mã uid base64 và kiểm tra tính hợp lệ của token bảo mật
def _resolve_user_from_uid_token(uidb64, token, generator):
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return None
    if not generator.check_token(user, token):
        return None
    return user


# Tạo cặp JWT access/refresh token và đính kèm role, email vào payload
def get_tokens_for_user(user, remember_me=True):
    refresh = RefreshToken.for_user(user)
    if not remember_me:
        refresh.set_exp(lifetime=timedelta(days=1))
    # Add custom claims to JWT token if helpful
    refresh['role'] = user.role
    refresh['email'] = user.email
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


# Đăng ký tài khoản khách hàng mới, gửi email xác thực và cấp JWT
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """
    Register a new customer account.
    POST /api/auth/register/
    """
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": _first_serializer_error(serializer)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = serializer.save()
    _record_login_history(request, user, provider='EMAIL')
    verify_url = None
    verification_sent = False
    try:
        verify_url = _send_verification_email(user)
        verification_sent = True
    except Exception:
        verification_sent = False

    tokens = get_tokens_for_user(user, remember_me=True)
    data = {
        "user": UserResponseSerializer(user).data,
        "tokens": tokens,
        "verification_sent": verification_sent,
    }
    if verify_url and _is_dev_console_email():
        data["dev_verify_url"] = verify_url

    return Response({
        "success": True,
        "data": data,
    }, status=status.HTTP_201_CREATED)


# Đăng nhập bằng email/mật khẩu, kiểm tra trạng thái ACTIVE và trả về JWT
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """
    Login user with email & password.
    POST /api/auth/login/
    """
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_INPUT",
                "message": "Email và password là bắt buộc."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    email = serializer.validated_data['email'].strip().lower()
    password = serializer.validated_data['password']
    remember_me = serializer.validated_data.get('remember_me', True)

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "AUTHENTICATION_FAILED",
                "message": "Email hoặc mật khẩu không chính xác."
            }
        }, status=status.HTTP_401_UNAUTHORIZED)

    if not user.check_password(password):
        return Response({
            "success": False,
            "error": {
                "code": "AUTHENTICATION_FAILED",
                "message": "Email hoặc mật khẩu không chính xác."
            }
        }, status=status.HTTP_401_UNAUTHORIZED)

    if user.status != 'ACTIVE':
        return Response({
            "success": False,
            "error": {
                "code": "ACCOUNT_DISABLED",
                "message": f"Tài khoản của bạn hiện đang ở trạng thái {user.status}."
            }
        }, status=status.HTTP_403_FORBIDDEN)

    _record_login_history(request, user, provider='EMAIL')
    tokens = get_tokens_for_user(user, remember_me=remember_me)

    return Response({
        "success": True,
        "data": {
            "user": UserResponseSerializer(user).data,
            "tokens": tokens
        }
    }, status=status.HTTP_200_OK)


# Cấp lại access token mới từ refresh token hợp lệ
@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token(request):
    """
    Refresh JWT access token using refresh token.
    POST /api/auth/refresh/
    """
    raw_refresh = (request.data.get('refresh') or '').strip()
    if not raw_refresh:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_INPUT",
                "message": "Thiếu refresh token."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        token = RefreshToken(raw_refresh)
        user_id = token.get('user_id')
        user = User.objects.filter(pk=user_id, status='ACTIVE').first()
        if not user:
            return Response({
                "success": False,
                "error": {
                    "code": "AUTHENTICATION_FAILED",
                    "message": "Phiên đăng nhập không hợp lệ hoặc tài khoản đã bị khóa."
                }
            }, status=status.HTTP_401_UNAUTHORIZED)
        access = token.access_token
        access['role'] = user.role
        access['email'] = user.email
        return Response({
            "success": True,
            "data": {
                "access": str(access),
                "refresh": str(token),
            }
        }, status=status.HTTP_200_OK)
    except TokenError:
        return Response({
            "success": False,
            "error": {
                "code": "TOKEN_EXPIRED",
                "message": "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
            }
        }, status=status.HTTP_401_UNAUTHORIZED)


# Xem hoặc cập nhật thông tin hồ sơ người dùng đang đăng nhập
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """
    Get or update current logged in user profile.
    GET / PATCH /api/auth/me/
    """
    user = request.user
    if request.method == 'GET':
        return Response({
            "success": True,
            "data": UserResponseSerializer(user).data
        }, status=status.HTTP_200_OK)

    serializer = ProfileUpdateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": _first_serializer_error(serializer)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    update_fields = ['updated_at']
    if 'name' in serializer.validated_data:
        user.name = serializer.validated_data['name']
        update_fields.append('name')
    if 'phone' in serializer.validated_data:
        user.phone = serializer.validated_data['phone']
        update_fields.append('phone')
    if 'avatar_url' in serializer.validated_data:
        user.avatar_url = serializer.validated_data['avatar_url']
        update_fields.append('avatar_url')

    user.save(update_fields=update_fields)

    return Response({
        "success": True,
        "data": UserResponseSerializer(user).data
    }, status=status.HTTP_200_OK)


# Đổi mật khẩu (hoặc đặt mật khẩu lần đầu cho tài khoản đăng nhập Google)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    """
    Change password for authenticated user (or set initial password for Google-only users).
    POST /api/auth/change-password/
    """
    serializer = ChangePasswordSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": _first_serializer_error(serializer)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = request.user
    current_password = serializer.validated_data.get('current_password', '')
    new_password = serializer.validated_data['new_password']

    if user.has_usable_password():
        if not current_password:
            return Response({
                "success": False,
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Vui lòng nhập mật khẩu hiện tại."
                }
            }, status=status.HTTP_400_BAD_REQUEST)
        if not user.check_password(current_password):
            return Response({
                "success": False,
                "error": {
                    "code": "INVALID_PASSWORD",
                    "message": "Mật khẩu hiện tại không chính xác."
                }
            }, status=status.HTTP_400_BAD_REQUEST)
        if current_password == new_password:
            return Response({
                "success": False,
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Mật khẩu mới không được trùng với mật khẩu hiện tại."
                }
            }, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save(update_fields=['password', 'updated_at'])

    return Response({
        "success": True,
        "data": {
            "message": "Đổi mật khẩu thành công.",
            "has_password": True,
        }
    }, status=status.HTTP_200_OK)


# Yêu cầu gửi email đặt lại mật khẩu (trả thông báo chung để tránh lộ email tồn tại)
@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):
    """
    Request password reset email.
    POST /api/auth/forgot-password/
    """
    serializer = ForgotPasswordSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Email không hợp lệ."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    email = serializer.validated_data['email'].strip().lower()
    user = User.objects.filter(email=email, status='ACTIVE').first()

    data = {
        "message": "Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được gửi."
    }

    if user:
        try:
            reset_url = _send_password_reset_email(user)
            if _is_dev_console_email():
                data["dev_preview_url"] = reset_url
        except Exception:
            return Response({
                "success": False,
                "error": {
                    "code": "EMAIL_SEND_FAILED",
                    "message": "Không thể gửi email đặt lại mật khẩu lúc này. Vui lòng thử lại sau."
                }
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response({
        "success": True,
        "data": data,
    }, status=status.HTTP_200_OK)


# Đặt lại mật khẩu mới bằng uid và token từ email
@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    """
    Reset password using uid + token from email link.
    POST /api/auth/reset-password/
    """
    serializer = ResetPasswordSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": _first_serializer_error(serializer)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = _resolve_user_from_uid_token(
        serializer.validated_data['uid'],
        serializer.validated_data['token'],
        default_token_generator,
    )
    if not user:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_TOKEN",
                "message": "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(serializer.validated_data['new_password'])
    user.save(update_fields=['password', 'updated_at'])

    return Response({
        "success": True,
        "data": {
            "message": "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới."
        }
    }, status=status.HTTP_200_OK)


# Xác thực email người dùng qua uid và token
@api_view(['POST'])
@permission_classes([AllowAny])
def verify_email(request):
    """
    Verify user's email address using uid + token.
    POST /api/auth/verify-email/
    """
    serializer = VerifyEmailSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Thiếu thông tin xác thực email."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = _resolve_user_from_uid_token(
        serializer.validated_data['uid'],
        serializer.validated_data['token'],
        email_verification_token_generator,
    )
    if not user:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_TOKEN",
                "message": "Liên kết xác thực email không hợp lệ hoặc đã được sử dụng."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    if not user.is_email_verified:
        user.is_email_verified = True
        user.save(update_fields=['is_email_verified', 'updated_at'])

    return Response({
        "success": True,
        "data": {
            "message": "Xác thực email thành công.",
            "user": UserResponseSerializer(user).data,
        }
    }, status=status.HTTP_200_OK)


# Gửi lại email xác thực cho người dùng chưa xác minh email
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def resend_verification(request):
    """
    Resend email verification link for the authenticated user.
    POST /api/auth/resend-verification/
    """
    user = request.user
    if user.is_email_verified:
        return Response({
            "success": True,
            "data": {
                "already_verified": True,
                "message": "Email của bạn đã được xác thực trước đó."
            }
        }, status=status.HTTP_200_OK)

    try:
        verify_url = _send_verification_email(user)
    except Exception:
        return Response({
            "success": False,
            "error": {
                "code": "EMAIL_SEND_FAILED",
                "message": "Không thể gửi email xác thực lúc này. Vui lòng thử lại sau."
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    data = {
        "already_verified": False,
        "message": "Email xác thực đã được gửi tới hộp thư của bạn."
    }
    if _is_dev_console_email():
        data["dev_preview_url"] = verify_url

    return Response({
        "success": True,
        "data": data,
    }, status=status.HTTP_200_OK)


# Lấy 20 lần đăng nhập gần nhất của tài khoản hiện tại
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def login_history(request):
    """
    List recent login history entries for the authenticated user.
    GET /api/auth/login-history/
    """
    entries = LoginHistory.objects.filter(user=request.user).order_by('-created_at')[:20]
    return Response({
        "success": True,
        "data": LoginHistorySerializer(entries, many=True).data,
    }, status=status.HTTP_200_OK)


# Đăng xuất (client tự xóa JWT ở phía trình duyệt)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """
    Logout current user.
    POST /api/auth/logout/
    """
    return Response({
        "success": True,
        "data": {
            "message": "Đăng xuất thành công."
        }
    }, status=status.HTTP_200_OK)


def _fetch_google_json(url, headers=None):
    req = urllib.request.Request(url, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as exc:
        raise ValueError(f"Google token verification failed ({exc.code}).") from exc
    except Exception as exc:
        raise ValueError("Không thể kết nối tới Google để xác thực tài khoản.") from exc


# Xác thực Google id_token hoặc access_token với API của Google
def _verify_google_token(access_token=None, id_token=None):
    expected_client_id = getattr(settings, 'GOOGLE_CLIENT_ID', '') or ''

    if id_token:
        query = urllib.parse.urlencode({'id_token': id_token})
        info = _fetch_google_json(f"https://oauth2.googleapis.com/tokeninfo?{query}")
        aud = info.get('aud') or info.get('azp')
        if expected_client_id and aud != expected_client_id:
            raise ValueError("Google token không khớp với ứng dụng hiện tại.")
        email_verified = info.get('email_verified') in (True, 'true', 'True')
        if not email_verified or not info.get('email'):
            raise ValueError("Tài khoản Google chưa xác minh email.")
        return {
            'email': info['email'].strip().lower(),
            'name': (info.get('name') or info['email'].split('@')[0]).strip(),
        }

    if access_token:
        query = urllib.parse.urlencode({'access_token': access_token})
        token_info = _fetch_google_json(f"https://www.googleapis.com/oauth2/v3/tokeninfo?{query}")
        aud = token_info.get('aud') or token_info.get('azp')
        if expected_client_id and aud != expected_client_id:
            raise ValueError("Google token không khớp với ứng dụng hiện tại.")

        user_info = _fetch_google_json(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={'Authorization': f"Bearer {access_token}"},
        )
        email_verified = user_info.get('email_verified') in (True, 'true', 'True')
        if not email_verified or not user_info.get('email'):
            raise ValueError("Tài khoản Google chưa xác minh email.")
        return {
            'email': user_info['email'].strip().lower(),
            'name': (user_info.get('name') or user_info['email'].split('@')[0]).strip(),
        }

    raise ValueError("Thiếu token xác thực Google.")


# Trả về Google Client ID công khai cho frontend khởi tạo đăng nhập Google
@api_view(['GET'])
@permission_classes([AllowAny])
def google_config(request):
    """
    Return public Google OAuth Client ID for frontend login.
    GET /api/auth/google/config/
    """
    client_id = getattr(settings, 'GOOGLE_CLIENT_ID', '') or ''
    return Response({
        "success": True,
        "data": {
            "client_id": client_id,
            "enabled": bool(client_id),
        }
    }, status=status.HTTP_200_OK)


# Đăng nhập hoặc tự động tạo tài khoản khách hàng từ Google OAuth token
@api_view(['POST'])
@permission_classes([AllowAny])
def google_login(request):
    """
    Login or register a customer using a verified Google OAuth token.
    POST /api/auth/google/
    """
    access_token = (request.data.get('access_token') or '').strip()
    id_token = (request.data.get('credential') or request.data.get('id_token') or '').strip()

    if not access_token and not id_token:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_INPUT",
                "message": "Thiếu token đăng nhập Google."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        google_profile = _verify_google_token(
            access_token=access_token or None,
            id_token=id_token or None,
        )
    except ValueError as exc:
        return Response({
            "success": False,
            "error": {
                "code": "GOOGLE_AUTH_FAILED",
                "message": str(exc)
            }
        }, status=status.HTTP_401_UNAUTHORIZED)

    email = google_profile['email']
    name = google_profile['name'] or email.split('@')[0]

    user = User.objects.filter(email=email).first()
    if user is None:
        user = User.objects.create_user(
            email=email,
            name=name[:255],
            password=None,
            role=RoleChoices.CUSTOMER,
            is_email_verified=True,
        )
    elif user.status != 'ACTIVE':
        return Response({
            "success": False,
            "error": {
                "code": "ACCOUNT_DISABLED",
                "message": f"Tài khoản của bạn hiện đang ở trạng thái {user.status}."
            }
        }, status=status.HTTP_403_FORBIDDEN)
    elif not user.is_email_verified:
        user.is_email_verified = True
        user.save(update_fields=['is_email_verified', 'updated_at'])

    _record_login_history(request, user, provider='GOOGLE')
    tokens = get_tokens_for_user(user, remember_me=True)
    return Response({
        "success": True,
        "data": {
            "user": UserResponseSerializer(user).data,
            "tokens": tokens
        }
    }, status=status.HTTP_200_OK)
