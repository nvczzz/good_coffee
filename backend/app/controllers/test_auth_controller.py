from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from app.auth.permissions import IsCustomerUser, IsAdminUser, IsOwnerOrAdmin

@api_view(['GET'])
@permission_classes([IsCustomerUser])
def customer_only_test(request):
    return Response({
        "success": True,
        "data": {"message": "Access granted to CUSTOMER"}
    })

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_only_test(request):
    return Response({
        "success": True,
        "data": {"message": "Access granted to ADMIN"}
    })

class DummyOrder:
    def __init__(self, order_id, user_id):
        self.id = order_id
        self.user_id = user_id

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_owner_test(request, order_id):
    # Dummy order with owner user_id = 100
    dummy_order = DummyOrder(order_id=order_id, user_id=100)
    permission = IsOwnerOrAdmin()
    if not permission.has_object_permission(request, None, dummy_order):
        return Response({
            "success": False,
            "error": {
                "code": "PERMISSION_DENIED",
                "message": "Bạn không có quyền truy cập đơn hàng này."
            }
        }, status=status.HTTP_403_FORBIDDEN)
    
    return Response({
        "success": True,
        "data": {"order_id": order_id, "owner_id": dummy_order.user_id}
    })
