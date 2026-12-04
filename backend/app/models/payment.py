from django.db import models
from app.models import Order


# Phương thức thanh toán được hệ thống hỗ trợ
class PaymentMethod(models.TextChoices):
    COD = 'COD', 'Thanh toán khi nhận hàng (COD)'
    BANK_TRANSFER = 'BANK_TRANSFER', 'Chuyển khoản Ngân hàng'
    ONLINE = 'ONLINE', 'Thanh toán Trực tuyến (Ví / Thẻ)'


# Trạng thái giao dịch thanh toán
class PaymentStatus(models.TextChoices):
    PENDING = 'PENDING', 'Chờ thanh toán'
    PROCESSING = 'PROCESSING', 'Đang xử lý'
    PAID = 'PAID', 'Đã thanh toán'
    FAILED = 'FAILED', 'Thanh toán thất bại'
    CANCELLED = 'CANCELLED', 'Đã hủy'
    REFUNDED = 'REFUNDED', 'Đã hoàn tiền'


# Giao dịch thanh toán gắn với đơn hàng và mã tham chiếu duy nhất
class Payment(models.Model):
    id = models.BigAutoField(primary_key=True)
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='payments',
        db_column='order_id'
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    method = models.CharField(
        max_length=30,
        choices=PaymentMethod.choices,
        default=PaymentMethod.COD,
    )
    status = models.CharField(
        max_length=30,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
    )
    transaction_reference = models.CharField(
        max_length=255,
        unique=True,
        null=True,
        blank=True
    )
    paid_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        db_table = 'payments'
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order'], name='idx_payments_order_id'),
            models.Index(fields=['status'], name='idx_payments_status'),
            models.Index(fields=['transaction_reference'], name='idx_payments_txn_ref'),
        ]

    def __str__(self):
        return f"Payment #{self.id} for Order #{self.order_id} - {self.method} ({self.status})"
