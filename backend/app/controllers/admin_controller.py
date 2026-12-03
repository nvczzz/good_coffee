from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q, Sum
from django.core.paginator import Paginator, EmptyPage

from app.models import Product, Category, Order, OrderStatus, Payment, PaymentStatus
from app.controllers.payment_controller import expire_overdue_bank_transfer_orders
from app.schemas import OrderSerializer, OrderStatusUpdateSerializer
from app.auth.permissions import IsAdminUser


# Allowed status transitions dictionary
ALLOWED_TRANSITIONS = {
    OrderStatus.PENDING: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    OrderStatus.CONFIRMED: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
    OrderStatus.PREPARING: [OrderStatus.READY, OrderStatus.CANCELLED],
    OrderStatus.READY: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
    OrderStatus.COMPLETED: [],  # Terminal state
    OrderStatus.CANCELLED: [],  # Terminal state
}


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_stats(request):
    """
    Get admin overview metrics (Admin only).
    GET /api/admin/stats
    """
    total_products = Product.objects.count()
    total_categories = Category.objects.count()

    total_orders = Order.objects.count()
    pending_orders = Order.objects.filter(status=OrderStatus.PENDING).count()
    preparing_orders = Order.objects.filter(status__in=[OrderStatus.CONFIRMED, OrderStatus.PREPARING]).count()
    ready_orders = Order.objects.filter(status=OrderStatus.READY).count()
    completed_orders = Order.objects.filter(status=OrderStatus.COMPLETED).count()
    cancelled_orders = Order.objects.filter(status=OrderStatus.CANCELLED).count()

    # Revenue calculated from completed orders
    revenue_agg = Order.objects.filter(status=OrderStatus.COMPLETED).aggregate(total=Sum('total_amount'))
    total_revenue = float(revenue_agg['total'] or 0)

    return Response({
        "success": True,
        "data": {
            "total_products": total_products,
            "total_categories": total_categories,
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "preparing_orders": preparing_orders,
            "ready_orders": ready_orders,
            "completed_orders": completed_orders,
            "cancelled_orders": cancelled_orders,
            "total_revenue": total_revenue
        }
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_list_orders(request):
    """
    Get paginated list of all orders across system (Admin only).
    GET /api/admin/orders
    Params: page, limit, search, status
    """
    expire_overdue_bank_transfer_orders()
    page_number = request.query_params.get('page', 1)
    limit_number = request.query_params.get('limit', 20)
    search_query = request.query_params.get('search', None)
    status_filter = request.query_params.get('status', None)

    try:
        page = max(1, int(page_number))
    except (ValueError, TypeError):
        page = 1

    try:
        limit = min(100, max(1, int(limit_number)))
    except (ValueError, TypeError):
        limit = 20

    queryset = Order.objects.prefetch_related('items', 'payments').all().order_by('-created_at')

    if status_filter and status_filter.upper() != 'ALL':
        queryset = queryset.filter(status=status_filter.upper())

    if search_query:
        term = search_query.strip()
        if term:
            # Check if search query is numeric (Order ID search)
            if term.isdigit():
                queryset = queryset.filter(
                    Q(id=int(term)) |
                    Q(customer_name__icontains=term) |
                    Q(customer_phone__icontains=term)
                )
            else:
                queryset = queryset.filter(
                    Q(customer_name__icontains=term) |
                    Q(customer_phone__icontains=term) |
                    Q(customer_address__icontains=term)
                )

    paginator = Paginator(queryset, limit)
    total_items = paginator.count
    total_pages = paginator.num_pages

    try:
        orders_page = paginator.page(page)
    except EmptyPage:
        orders_page = []

    serializer = OrderSerializer(orders_page, many=True)

    return Response({
        "success": True,
        "data": {
            "items": serializer.data,
            "total": total_items,
            "page": page,
            "limit": limit,
            "total_pages": total_pages
        }
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_order(request, order_id):
    """
    Get single order details for admin (Admin only).
    GET /api/admin/orders/{order_id}
    """
    try:
        order = Order.objects.prefetch_related('items', 'payments').get(id=order_id)
    except Order.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy đơn hàng."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    return Response({
        "success": True,
        "data": OrderSerializer(order).data
    }, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_order_status(request, order_id):
    """
    Update order status with business rule transition check (Admin only).
    PATCH /api/admin/orders/{order_id}/status
    """
    serializer = OrderStatusUpdateSerializer(data=request.data)
    if not serializer.is_valid():
        errors = [f"{field}: {', '.join([str(e) for e in err_list])}" for field, err_list in serializer.errors.items()]
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(errors)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    new_status = serializer.validated_data['status']

    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy đơn hàng."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    # Check state transition rules
    current_status = order.status
    if current_status == new_status:
        return Response({
            "success": True,
            "data": OrderSerializer(order).data,
            "message": "Đơn hàng đã ở trạng thái này."
        }, status=status.HTTP_200_OK)

    allowed = ALLOWED_TRANSITIONS.get(current_status, [])
    if new_status not in allowed:
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_STATUS_TRANSITION",
                "message": f"Chuyển trạng thái từ '{current_status}' sang '{new_status}' không hợp lệ."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    order.status = new_status
    order.save()

    return Response({
        "success": True,
        "data": OrderSerializer(order).data,
        "message": f"Đã cập nhật trạng thái đơn hàng #{order.id} sang {new_status}."
    }, status=status.HTTP_200_OK)
