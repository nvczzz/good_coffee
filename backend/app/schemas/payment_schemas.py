from datetime import timedelta
from rest_framework import serializers
from app.models import Payment, PaymentMethod, PaymentStatus


# Schema trả về thông tin thanh toán kèm thời hạn chuyển khoản (20 phút)
class PaymentSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    expires_at = serializers.SerializerMethodField()

    def get_expires_at(self, obj):
        if (
            obj.method == PaymentMethod.BANK_TRANSFER
            and obj.status in [PaymentStatus.PENDING, PaymentStatus.PROCESSING]
            and obj.created_at
        ):
            return (obj.created_at + timedelta(minutes=20)).isoformat()
        return None

    class Meta:
        model = Payment
        fields = [
            'id',
            'order_id',
            'amount',
            'method',
            'status',
            'transaction_reference',
            'paid_at',
            'expires_at',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'order_id', 'amount', 'status', 'paid_at', 'expires_at', 'created_at', 'updated_at']


# Schema khởi tạo giao dịch thanh toán cho đơn hàng
class PaymentCreateSerializer(serializers.Serializer):
    order_id = serializers.IntegerField(required=True)
    method = serializers.ChoiceField(
        choices=PaymentMethod.choices,
        required=False,
        default=PaymentMethod.COD
    )


# Schema xử lý kết quả thanh toán (PAY/FAIL/CANCEL)
class PaymentProcessSerializer(serializers.Serializer):
    action = serializers.ChoiceField(
        choices=['PAY', 'FAIL', 'CANCEL'],
        required=True
    )
    transaction_reference = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True
    )


# Schema dữ liệu webhook từ cổng thanh toán kèm chữ ký xác thực
class PaymentWebhookSerializer(serializers.Serializer):
    payment_id = serializers.IntegerField(required=True)
    transaction_reference = serializers.CharField(required=True)
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=True)
    status = serializers.ChoiceField(choices=['SUCCESS', 'FAILED'], required=True)
    signature = serializers.CharField(required=True)
