from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

# Endpoint kiểm tra trạng thái hoạt động của server (không yêu cầu đăng nhập)
@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """
    Health check endpoint for checking server status.
    GET /api/health/
    """
    return Response({
        "success": True,
        "data": {
            "status": "ok"
        }
    })
