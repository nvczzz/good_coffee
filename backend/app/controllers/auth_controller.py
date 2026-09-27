from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from app.models import User
from app.schemas import RegisterSerializer, LoginSerializer, UserResponseSerializer

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    # Add custom claims to JWT token if helpful
    refresh['role'] = user.role
    refresh['email'] = user.email
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """
    Register a new customer account.
    POST /api/auth/register/
    """
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        error_messages = []
        for field, errors in serializer.errors.items():
            error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(error_messages)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = serializer.save()
    tokens = get_tokens_for_user(user)

    return Response({
        "success": True,
        "data": {
            "user": UserResponseSerializer(user).data,
            "tokens": tokens
        }
    }, status=status.HTTP_201_CREATED)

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

    tokens = get_tokens_for_user(user)

    return Response({
        "success": True,
        "data": {
            "user": UserResponseSerializer(user).data,
            "tokens": tokens
        }
    }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """
    Get current logged in user details.
    GET /api/auth/me/
    """
    user = request.user
    return Response({
        "success": True,
        "data": UserResponseSerializer(user).data
    }, status=status.HTTP_200_OK)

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
