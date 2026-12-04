from datetime import timedelta
import hashlib
import hmac
import uuid
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from app.auth.permissions import IsAuthenticatedUser
from app.controllers.utils import err, get_order_for_user, validate_or_400
from app.models import Order, OrderStatus, Payment, PaymentMethod, PaymentStatus
from app.schemas import (
    PaymentCreateSerializer,
    PaymentProcessSerializer,
    PaymentSerializer,
    PaymentWebhookSerializer,
)

# Secret token used for mock webhook signature verification
WEBHOOK_SECRET = getattr(settings, 'PAYMENT_WEBHOOK_SECRET', 'cafe_ai_payment_webhook_secret_key_2026')
BANK_TRANSFER_TIMEOUT_MINUTES = 20


def expire_overdue_bank_transfer_orders(user=None, order_id=None):
    """
    Auto-cancel BANK_TRANSFER orders & payments that remain unpaid past 20 minutes.
    """
    cutoff = timezone.now() - timedelta(minutes=BANK_TRANSFER_TIMEOUT_MINUTES)
    qs = Payment.objects.filter(
        method=PaymentMethod.BANK_TRANSFER,
        status__in=[PaymentStatus.PENDING, PaymentStatus.PROCESSING],
        created_at__lte=cutoff,
    )
    if order_id is not None:
        qs = qs.filter(order_id=order_id)
    elif user is not None:
        qs = qs.filter(order__user=user)

    overdue_order_ids = list(qs.values_list('order_id', flat=True).distinct())
    if not overdue_order_ids:
        return 0

    # Khóa bản ghi thanh toán trong transaction để tránh race condition khi bấm thanh toán nhiều lần
    with transaction.atomic():
        qs.update(status=PaymentStatus.CANCELLED, updated_at=timezone.now())
        Order.objects.filter(
            id__in=overdue_order_ids,
            status__in=[OrderStatus.PENDING, OrderStatus.CONFIRMED],
        ).update(status=OrderStatus.CANCELLED, updated_at=timezone.now())

    return len(overdue_order_ids)


def _mark_payment_paid(payment, txn_ref):
    """Đánh dấu giao dịch đã thanh toán và tự động chuyển đơn hàng PENDING -> CONFIRMED."""
    payment.status = PaymentStatus.PAID
    payment.paid_at = timezone.now()
    payment.transaction_reference = txn_ref
    payment.save()

    order = payment.order
    if order.status == OrderStatus.PENDING:
        order.status = OrderStatus.CONFIRMED
        order.save()


def generate_webhook_signature(payment_id: int, amount: str, transaction_reference: str) -> str:
    """Helper function to generate HMAC SHA256 signature for payment webhook verification."""
    message = f"{payment_id}:{amount}:{transaction_reference}".encode('utf-8')
    return hmac.new(WEBHOOK_SECRET.encode('utf-8'), message, hashlib.sha256).hexdigest()


@api_view(['POST'])
@permission_classes([IsAuthenticatedUser])
def create_payment(request):
    """
    Create or initialize a payment record for an order.
    POST /api/payments
    Amount is automatically extracted from Order.total_amount (client amount is ignored).
    """
    data, error_res = validate_or_400(PaymentCreateSerializer(data=request.data))
    if error_res:
        return error_res

    order_id = data['order_id']
    method = data['method']

    order, error_res = get_order_for_user(request.user, order_id)
    if error_res:
        return error_res

    if order.status == OrderStatus.CANCELLED:
        return Response({
            "success": False,
            "error": {
                "code": "ORDER_CANCELLED",
                "message": "Không thể tạo thanh toán cho đơn hàng đã hủy."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    # Khóa bản ghi thanh toán trong transaction để tránh race condition khi bấm thanh toán nhiều lần
    with transaction.atomic():
        # Check if active payment already exists for this order
        existing_payment = Payment.objects.filter(order=order).exclude(status__in=[PaymentStatus.FAILED, PaymentStatus.CANCELLED]).first()

        if existing_payment:
            if existing_payment.status == PaymentStatus.PAID:
                return Response({
                    "success": True,
                    "data": PaymentSerializer(existing_payment).data,
                    "message": "Đơn hàng này đã được thanh toán thành công."
                }, status=status.HTTP_200_OK)
            
            # If PENDING, update method if requested
            if existing_payment.method != method:
                existing_payment.method = method
                existing_payment.save()

            return Response({
                "success": True,
                "data": PaymentSerializer(existing_payment).data
            }, status=status.HTTP_200_OK)

        # STRICT RE-CALCULATION / EXTRACTION: Amount comes ONLY from order.total_amount
        payment = Payment.objects.create(
            order=order,
            amount=order.total_amount,
            method=method,
            status=PaymentStatus.PENDING
        )

        return Response({
            "success": True,
            "data": PaymentSerializer(payment).data
        }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticatedUser])
def get_payment(request, payment_id):
    """
    Get single payment details (Ownership enforced).
    GET /api/payments/{payment_id}
    """
    try:
        payment = Payment.objects.select_related('order').get(id=payment_id)
        # Check ownership: request user must own order or be ADMIN
        if getattr(request.user, 'role', None) != 'ADMIN' and payment.order.user_id != request.user.id:
            return Response({
                "success": False,
                "error": {
                    "code": "NOT_FOUND",
                    "message": "Không tìm thấy thông tin thanh toán hoặc bạn không có quyền truy cập."
                }
            }, status=status.HTTP_404_NOT_FOUND)
    except Payment.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy thông tin thanh toán."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    if expire_overdue_bank_transfer_orders(order_id=payment.order_id):
        payment.refresh_from_db()

    return Response({
        "success": True,
        "data": PaymentSerializer(payment).data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticatedUser])
def get_order_payments(request, order_id):
    """
    Get all payment attempts for a specific order (Ownership enforced).
    GET /api/orders/{order_id}/payments
    """
    order, error_res = get_order_for_user(request.user, order_id, not_found_message="Không tìm thấy đơn hàng.")
    if error_res:
        return error_res

    expire_overdue_bank_transfer_orders(order_id=order.id)
    payments = Payment.objects.filter(order=order).order_by('-created_at')
    return Response({
        "success": True,
        "data": PaymentSerializer(payments, many=True).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticatedUser])
def process_payment(request, payment_id):
    """
    Process payment state transition (PAY, FAIL, CANCEL).
    POST /api/payments/{payment_id}/process
    """
    data, error_res = validate_or_400(PaymentProcessSerializer(data=request.data))
    if error_res:
        return error_res

    action = data['action']
    ref = data.get('transaction_reference')

    # Khóa bản ghi thanh toán trong transaction để tránh race condition khi bấm thanh toán nhiều lần
    with transaction.atomic():
        try:
            payment = Payment.objects.select_related('order').select_for_update().get(id=payment_id)
            if getattr(request.user, 'role', None) != 'ADMIN' and payment.order.user_id != request.user.id:
                return err("NOT_FOUND", "Không tìm thấy thông tin thanh toán hoặc bạn không có quyền truy cập.", status.HTTP_404_NOT_FOUND)
        except Payment.DoesNotExist:
            return err("NOT_FOUND", "Không tìm thấy thông tin thanh toán.", status.HTTP_404_NOT_FOUND)

        # Tự hủy nếu đơn chuyển khoản ngân hàng đã quá hạn 20 phút
        if expire_overdue_bank_transfer_orders(order_id=payment.order_id):
            return err(
                "PAYMENT_EXPIRED",
                "Đã quá hạn 20 phút thanh toán chuyển khoản. Đơn hàng đã tự động hủy.",
                status.HTTP_400_BAD_REQUEST,
            )

        if payment.status == PaymentStatus.CANCELLED or payment.order.status == OrderStatus.CANCELLED:
            return err("ORDER_CANCELLED", "Thanh toán hoặc đơn hàng đã bị hủy.", status.HTTP_400_BAD_REQUEST)

        if action == 'PAY':
            if payment.status == PaymentStatus.PAID:
                return Response({
                    "success": True,
                    "data": PaymentSerializer(payment).data,
                    "message": "Thanh toán đã ở trạng thái thành công."
                }, status=status.HTTP_200_OK)

            txn_ref = ref or f"TXN-{payment.id}-{uuid.uuid4().hex[:8].upper()}"
            _mark_payment_paid(payment, txn_ref)

        elif action == 'FAIL':
            payment.status = PaymentStatus.FAILED
            payment.save()

        elif action == 'CANCEL':
            payment.status = PaymentStatus.CANCELLED
            payment.save()

        return Response({
            "success": True,
            "data": PaymentSerializer(payment).data
        }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def payment_webhook(request):
    """
    Simulated Online Gateway Webhook/Callback handler.
    POST /api/payments/webhook
    Includes: Signature Verification, Amount Verification, and Idempotency.
    """
    serializer = PaymentWebhookSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_WEBHOOK_PAYLOAD",
                "message": "Dữ liệu webhook không hợp lệ."
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    payment_id = serializer.validated_data['payment_id']
    txn_ref = serializer.validated_data['transaction_reference']
    gateway_amount = serializer.validated_data['amount']
    gateway_status = serializer.validated_data['status']
    signature = serializer.validated_data['signature']

    # 1. VERIFY SIGNATURE
    expected_signature = generate_webhook_signature(payment_id, str(gateway_amount), txn_ref)
    if not hmac.compare_digest(signature, expected_signature):
        return Response({
            "success": False,
            "error": {
                "code": "INVALID_SIGNATURE",
                "message": "Xác thực chữ ký webhook thất bại!"
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    # 2. FETCH PAYMENT RECORD
    try:
        payment = Payment.objects.select_related('order').select_for_update().get(id=payment_id)
    except Payment.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "PAYMENT_NOT_FOUND",
                "message": "Không tìm thấy bản ghi thanh toán."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    # 3. AMOUNT VERIFICATION: gateway_amount MUST EQUAL payment.amount AND order.total_amount
    if gateway_amount != payment.amount or payment.amount != payment.order.total_amount:
        payment.status = PaymentStatus.FAILED
        payment.save()
        return Response({
            "success": False,
            "error": {
                "code": "AMOUNT_MISMATCH",
                "message": f"Số tiền không khớp! Gateway: {gateway_amount}, DB: {payment.amount}"
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    # 4. IDEMPOTENCY CHECK
    if payment.status == PaymentStatus.PAID:
        return Response({
            "success": True,
            "data": PaymentSerializer(payment).data,
            "message": "Webhook đã được xử lý trước đó (Idempotent)."
        }, status=status.HTTP_200_OK)

    # 5. PROCESS GATEWAY RESULT ATOMICALLY
    # Khóa bản ghi thanh toán trong transaction để tránh race condition khi bấm thanh toán nhiều lần
    with transaction.atomic():
        if gateway_status == 'SUCCESS':
            _mark_payment_paid(payment, txn_ref)
        else:
            payment.status = PaymentStatus.FAILED
            payment.save()

    return Response({
        "success": True,
        "data": PaymentSerializer(payment).data
    }, status=status.HTTP_200_OK)
