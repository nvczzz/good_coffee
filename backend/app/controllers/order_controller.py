from decimal import Decimal
import logging

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction

from app.models import Order, OrderItem, OrderStatus, Product, ProductStatus, Cart, Payment, PaymentStatus
from app.controllers.payment_controller import expire_overdue_bank_transfer_orders
from app.schemas import OrderSerializer, OrderCreateSerializer
from app.auth.permissions import IsAuthenticatedUser

logger = logging.getLogger(__name__)

PROMO_CATALOG = [
    {
        'code': 'WELCOME10',
        'title': 'Giảm 10.000đ cho đơn từ 30.000đ',
        'description': 'Ưu đãi làm quen dành cho mọi thức uống tại GOOD COFFEE.',
        'type': 'fixed',
        'value': 10000,
        'min_subtotal': 30000,
        'max_discount': 10000,
    },
    {
        'code': 'GOODCOFFEE10',
        'title': 'Giảm 10% tối đa 30.000đ',
        'description': 'Áp dụng cho đơn hàng từ 50.000đ trở lên.',
        'type': 'percent',
        'value': 10,
        'min_subtotal': 50000,
        'max_discount': 30000,
    },
    {
        'code': 'CAFFE15K',
        'title': 'Giảm 15.000đ cho đơn từ 70.000đ',
        'description': 'Tiết kiệm thêm khi đặt từ 2 ly cà phê trở lên.',
        'type': 'fixed',
        'value': 15000,
        'min_subtotal': 70000,
        'max_discount': 15000,
    },
]


def _evaluate_promo_code(raw_code, subtotal):
    code = (raw_code or '').strip().upper()
    if not code:
        return None, Decimal('0')

    promo = next((item for item in PROMO_CATALOG if item['code'] == code), None)
    if not promo:
        raise ValueError(f"Mã khuyến mãi '{code}' không hợp lệ hoặc đã hết hạn.")

    sub = Decimal(str(subtotal or 0))
    min_sub = Decimal(str(promo['min_subtotal']))
    if sub < min_sub:
        raise ValueError(
            f"Mã {code} yêu cầu đơn tối thiểu {int(min_sub):,}đ.".replace(',', '.')
        )

    if promo['type'] == 'percent':
        raw_discount = (sub * Decimal(str(promo['value'])) / Decimal('100')).quantize(Decimal('1'))
        max_disc = Decimal(str(promo['max_discount']))
        discount = min(raw_discount, max_disc, sub)
    else:
        discount = min(Decimal(str(promo['value'])), sub)

    return promo, discount


def _create_order_logic(request):
    serializer = OrderCreateSerializer(data=request.data)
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

    customer_name = serializer.validated_data['customer_name']
    customer_phone = serializer.validated_data['customer_phone']
    customer_address = serializer.validated_data['customer_address']
    note = serializer.validated_data['note']
    promo_code = serializer.validated_data.get('promo_code', '')
    raw_items = serializer.validated_data.get('items', None)

    # If items are not passed explicitly in payload, read from user's active Cart
    items_to_process = []
    user_cart = None

    if raw_items:
        items_to_process = raw_items
    else:
        user_cart = Cart.objects.filter(user=request.user).first()
        if user_cart and user_cart.items.exists():
            for cart_item in user_cart.items.select_related('product').all():
                items_to_process.append({
                    'product_id': cart_item.product_id,
                    'quantity': cart_item.quantity
                })

    if not items_to_process:
        return Response({
            "success": False,
            "error": {
                "code": "EMPTY_CART",
                "message": "Giỏ hàng trống. Vui lòng chọn sản phẩm trước khi tạo đơn hàng."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        with transaction.atomic():
            calculated_items = []
            calculated_subtotal = 0

            for item_data in items_to_process:
                pid = item_data['product_id']
                qty = item_data['quantity']

                try:
                    product = Product.objects.select_for_update().get(id=pid)
                except Product.DoesNotExist:
                    raise ValueError(f"Sản phẩm ID {pid} không tồn tại.")

                if product.status != ProductStatus.ACTIVE:
                    raise ValueError(f"Sản phẩm '{product.name}' hiện đang tạm ngưng phục vụ.")

                # TRUSTED PRICE SNAPSHOT FROM DATABASE
                unit_price = product.price
                item_subtotal = unit_price * qty
                calculated_subtotal += item_subtotal

                calculated_items.append({
                    'product': product,
                    'product_name': product.name,
                    'unit_price': unit_price,
                    'quantity': qty,
                    'subtotal': item_subtotal
                })

            shipping_fee = Decimal('0')
            _, discount = _evaluate_promo_code(promo_code, calculated_subtotal)
            total_amount = max(Decimal('0'), calculated_subtotal + shipping_fee - discount)

            # Create Order
            order = Order.objects.create(
                user=request.user,
                status=OrderStatus.PENDING,
                subtotal=calculated_subtotal,
                discount=discount,
                shipping_fee=shipping_fee,
                total_amount=total_amount,
                customer_name=customer_name,
                customer_phone=customer_phone,
                customer_address=customer_address,
                note=note
            )

            # Create OrderItems (Snapshots)
            for calc_item in calculated_items:
                OrderItem.objects.create(
                    order=order,
                    product=calc_item['product'],
                    product_name=calc_item['product_name'],
                    unit_price=calc_item['unit_price'],
                    quantity=calc_item['quantity'],
                    subtotal=calc_item['subtotal']
                )

            # Clear cart only after successful order & order_items creation
            if user_cart:
                user_cart.items.all().delete()

            return Response({
                "success": True,
                "data": OrderSerializer(order).data
            }, status=status.HTTP_201_CREATED)

    except ValueError as val_err:
        return Response({
            "success": False,
            "error": {
                "code": "ORDER_CREATION_FAILED",
                "message": str(val_err)
            }
        }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error("Order creation error for user %s: %s", getattr(request, 'user', 'unknown'), str(e), exc_info=True)
        return Response({
            "success": False,
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "Lỗi hệ thống khi tạo đơn hàng. Vui lòng thử lại sau."
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


def _list_orders_logic(request):
    expire_overdue_bank_transfer_orders(user=request.user)
    orders = Order.objects.filter(user=request.user).prefetch_related('items').order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response({
        "success": True,
        "data": serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedUser])
def orders_root(request):
    """
    GET /api/orders -> List user orders
    POST /api/orders -> Create new order
    """
    if request.method == 'POST':
        return _create_order_logic(request)
    return _list_orders_logic(request)


@api_view(['POST'])
@permission_classes([IsAuthenticatedUser])
def create_order(request):
    """
    Create a new order for current user.
    POST /api/orders/create
    """
    return _create_order_logic(request)


@api_view(['GET'])
@permission_classes([IsAuthenticatedUser])
def list_orders(request):
    """
    Get current user's order history.
    GET /api/orders
    """
    return _list_orders_logic(request)


@api_view(['GET'])
@permission_classes([IsAuthenticatedUser])
def get_order(request, order_id):
    """
    Get single order detail for current user (Ownership enforced).
    GET /api/orders/{order_id}
    """
    expire_overdue_bank_transfer_orders(order_id=order_id)
    try:
        if getattr(request.user, 'role', None) == 'ADMIN':
            order = Order.objects.prefetch_related('items').get(id=order_id)
        else:
            order = Order.objects.prefetch_related('items').get(id=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy đơn hàng hoặc bạn không có quyền truy cập."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    return Response({
        "success": True,
        "data": OrderSerializer(order).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticatedUser])
def cancel_order(request, order_id):
    """
    Cancel an order (Customer can only cancel if in PENDING or CONFIRMED state).
    POST /api/orders/{order_id}/cancel
    """
    try:
        if getattr(request.user, 'role', None) == 'ADMIN':
            order = Order.objects.get(id=order_id)
        else:
            order = Order.objects.get(id=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy đơn hàng hoặc bạn không có quyền truy cập."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    if order.status not in [OrderStatus.PENDING, OrderStatus.CONFIRMED]:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_STATUS_TRANSITION",
                "message": f"Không thể hủy đơn hàng ở trạng thái '{order.status}'. Đơn hàng đang được pha chế hoặc đã hoàn thành."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        order.status = OrderStatus.CANCELLED
        order.save()

        # Update associated payments to CANCELLED if pending/processing
        Payment.objects.filter(order=order, status__in=[PaymentStatus.PENDING, PaymentStatus.PROCESSING]).update(
            status=PaymentStatus.CANCELLED
        )

    return Response({
        "success": True,
        "data": OrderSerializer(order).data,
        "message": "Đơn hàng đã được hủy thành công."
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_promos(request):
    """
    List active promo codes for the cart & checkout promo picker.
    GET /api/promos
    """
    return Response({
        "success": True,
        "data": {
            "items": PROMO_CATALOG,
        }
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def validate_promo(request):
    """
    Validate a promo code against a cart subtotal.
    POST /api/promos/validate
    """
    code = (request.data.get('code') or '').strip()
    if not code:
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Vui lòng nhập mã giảm giá."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    subtotal = request.data.get('subtotal', 0)
    try:
        promo, discount = _evaluate_promo_code(code, subtotal)
    except ValueError as ve:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_PROMO",
                "message": str(ve)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    sub_decimal = Decimal(str(subtotal or 0))
    final_total = max(Decimal('0'), sub_decimal - discount)
    return Response({
        "success": True,
        "data": {
            "code": promo['code'],
            "title": promo['title'],
            "description": promo['description'],
            "type": promo['type'],
            "value": promo['value'],
            "min_subtotal": promo['min_subtotal'],
            "max_discount": promo['max_discount'],
            "discount_amount": float(discount),
            "final_total": float(final_total),
        },
        "message": f"Đã áp dụng mã {promo['code']}."
    }, status=status.HTTP_200_OK)
