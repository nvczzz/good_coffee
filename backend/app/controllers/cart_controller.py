from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.db import DatabaseError

from app.models import Cart, CartItem, Product, ProductStatus
from app.schemas import (
    CartSerializer,
    CartItemSerializer,
    CartItemCreateSerializer,
    CartItemUpdateSerializer
)
from app.auth.permissions import IsAuthenticatedUser


# Lấy hoặc tạo mới giỏ hàng gắn với người dùng hiện tại
def _get_or_create_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


# Lấy thông tin giỏ hàng hiện tại của người dùng đã đăng nhập
@api_view(['GET'])
@permission_classes([IsAuthenticatedUser])
def get_cart(request):
    """
    Get current user's active cart.
    GET /api/cart
    """
    cart = _get_or_create_user_cart(request.user)
    serializer = CartSerializer(cart)
    return Response({
        "success": True,
        "data": serializer.data
    }, status=status.HTTP_200_OK)


# Thêm sản phẩm vào giỏ hoặc cộng dồn số lượng nếu đã có
@api_view(['POST'])
@permission_classes([IsAuthenticatedUser])
def add_cart_item(request):
    """
    Add product to cart or increment quantity if already exists.
    POST /api/cart/items
    """
    serializer = CartItemCreateSerializer(data=request.data)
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

    product_id = serializer.validated_data['product_id']
    add_quantity = serializer.validated_data['quantity']

    cart = _get_or_create_user_cart(request.user)

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Sản phẩm không tồn tại."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    if product.status != ProductStatus.ACTIVE:
        return Response({
            "success": False,
            "error": {
                "code": "PRODUCT_INACTIVE",
                "message": f"Sản phẩm '{product.name}' hiện đang tạm ngưng phục vụ."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    cart_item, created = CartItem.objects.get_or_create(
        cart=cart,
        product=product,
        defaults={'quantity': add_quantity}
    )

    if not created:
        cart_item.quantity += add_quantity
        cart_item.save()

    # Trả về toàn bộ giỏ hàng mới nhất để đồng bộ giao diện client
    cart.refresh_from_db()
    return Response({
        "success": True,
        "data": {
            "item": CartItemSerializer(cart_item).data,
            "cart": CartSerializer(cart).data
        }
    }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


# Cập nhật số lượng (0 để xóa) hoặc xóa hẳn một dòng sản phẩm khỏi giỏ hàng
@api_view(['PATCH', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticatedUser])
def cart_item_detail(request, item_id):
    """
    Update quantity or remove cart item.
    PATCH/PUT/DELETE /api/cart/items/{item_id}
    """
    cart = _get_or_create_user_cart(request.user)

    try:
        cart_item = CartItem.objects.get(id=item_id, cart=cart)
    except CartItem.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Sản phẩm không có trong giỏ hàng."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        try:
            cart_item.delete()
            cart.refresh_from_db()
        except DatabaseError:
            return Response({
                "success": False,
                "error": {
                    "code": "DATABASE_ERROR",
                    "message": "Không thể xóa sản phẩm. Vui lòng thử lại."
                }
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response({
            "success": True,
            "data": {
                "message": "Đã xóa sản phẩm khỏi giỏ hàng.",
                "cart": CartSerializer(cart).data
            }
        }, status=status.HTTP_200_OK)

    # Update quantity
    serializer = CartItemUpdateSerializer(data=request.data)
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

    new_quantity = serializer.validated_data['quantity']

    # Giới hạn số lượng tối đa mỗi sản phẩm là 99 để tránh dữ liệu bất thường
    MAX_QUANTITY = 99
    if new_quantity > MAX_QUANTITY:
        return Response({
            "success": False,
            "error": {
                "code": "QUANTITY_EXCEEDED",
                "message": f"Số lượng tối đa cho mỗi sản phẩm là {MAX_QUANTITY}."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        if new_quantity == 0:
            cart_item.delete()
        else:
            cart_item.quantity = new_quantity
            cart_item.save()
        cart.refresh_from_db()
    except DatabaseError:
        return Response({
            "success": False,
            "error": {
                "code": "DATABASE_ERROR",
                "message": "Không thể cập nhật giỏ hàng. Vui lòng thử lại."
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response({
        "success": True,
        "data": {
            "cart": CartSerializer(cart).data
        }
    }, status=status.HTTP_200_OK)
