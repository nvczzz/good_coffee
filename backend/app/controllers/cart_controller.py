from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from app.models import Cart, CartItem, Product
from app.schemas import (
    CartSerializer,
    CartItemSerializer,
    CartItemCreateSerializer,
    CartItemUpdateSerializer
)
from app.auth.permissions import IsAuthenticatedUser


def _get_or_create_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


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
    product = Product.objects.get(id=product_id)

    cart_item, created = CartItem.objects.get_or_create(
        cart=cart,
        product=product,
        defaults={'quantity': add_quantity}
    )

    if not created:
        cart_item.quantity += add_quantity
        cart_item.save()

    # Return updated full cart for client sync
    cart.refresh_from_db()
    return Response({
        "success": True,
        "data": {
            "item": CartItemSerializer(cart_item).data,
            "cart": CartSerializer(cart).data
        }
    }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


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
        cart_item.delete()
        cart.refresh_from_db()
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

    if new_quantity == 0:
        cart_item.delete()
    else:
        cart_item.quantity = new_quantity
        cart_item.save()

    cart.refresh_from_db()
    return Response({
        "success": True,
        "data": {
            "cart": CartSerializer(cart).data
        }
    }, status=status.HTTP_200_OK)
