from django.core.paginator import EmptyPage, Paginator
from rest_framework import status
from rest_framework.response import Response

from app.models import Order


def err(code, message, status_code=status.HTTP_400_BAD_REQUEST):
    """Trả về JSON lỗi theo format chuẩn của API."""
    return Response(
        {"success": False, "error": {"code": code, "message": message}},
        status=status_code,
    )


def validate_or_400(serializer):
    """Kiểm tra dữ liệu serializer; trả về (validated_data, None) hoặc (None, Response 400)."""
    if serializer.is_valid():
        return serializer.validated_data, None
    errors = [
        f"{field}: {', '.join(str(e) for e in err_list)}"
        for field, err_list in serializer.errors.items()
    ]
    return None, err("VALIDATION_ERROR", "; ".join(errors), status.HTTP_400_BAD_REQUEST)


def paginate_queryset(request, queryset, serializer_cls, default_limit=20, max_limit=100):
    """Phân trang chuẩn theo query ?page=...&limit=... cho các endpoint danh sách."""
    try:
        page = max(1, int(request.query_params.get('page', 1)))
    except (ValueError, TypeError):
        page = 1
    try:
        limit = min(max_limit, max(1, int(request.query_params.get('limit', default_limit))))
    except (ValueError, TypeError):
        limit = default_limit

    paginator = Paginator(queryset, limit)
    try:
        page_obj = paginator.page(page)
        items = serializer_cls(page_obj, many=True).data
    except EmptyPage:
        items = []

    return {
        "items": items,
        "total": paginator.count,
        "page": page,
        "limit": limit,
        "total_pages": paginator.num_pages,
    }


def get_order_for_user(user, order_id, qs=None, not_found_message="Không tìm thấy đơn hàng hoặc bạn không có quyền truy cập."):
    """Lấy đơn hàng theo ID; Admin xem được mọi đơn, khách chỉ xem được đơn của mình."""
    manager = qs if qs is not None else Order.objects
    try:
        if getattr(user, 'role', None) == 'ADMIN':
            return manager.get(id=order_id), None
        return manager.get(id=order_id, user=user), None
    except Order.DoesNotExist:
        return None, err("NOT_FOUND", not_found_message, status.HTTP_404_NOT_FOUND)
