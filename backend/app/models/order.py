from django.db import models
from app.models import User, Product


# Các trạng thái vòng đời của đơn hàng
class OrderStatus(models.TextChoices):
    PENDING = 'PENDING', 'PENDING'
    CONFIRMED = 'CONFIRMED', 'CONFIRMED'
    PREPARING = 'PREPARING', 'PREPARING'
    READY = 'READY', 'READY'
    COMPLETED = 'COMPLETED', 'COMPLETED'
    CANCELLED = 'CANCELLED', 'CANCELLED'


# Đơn hàng của khách hàng cùng thông tin tổng tiền và giao nhận
class Order(models.Model):
    id = models.BigAutoField(primary_key=True)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='orders',
        db_column='user_id'
    )
    status = models.CharField(
        max_length=20,
        choices=OrderStatus.choices,
        default=OrderStatus.PENDING,
    )
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping_fee = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    customer_name = models.CharField(max_length=255)
    customer_phone = models.CharField(max_length=50)
    customer_address = models.TextField(blank=True, default='')
    note = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        db_table = 'orders'
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user'], name='idx_orders_user_id'),
            models.Index(fields=['status'], name='idx_orders_status'),
        ]

    def __str__(self):
        return f"Order #{self.id} - {self.customer_name} ({self.status})"


# Chi tiết từng sản phẩm trong đơn hàng (lưu snapshot tên & đơn giá tại thời điểm đặt)
class OrderItem(models.Model):
    id = models.BigAutoField(primary_key=True)
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        db_column='order_id'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        related_name='order_items',
        db_column='product_id'
    )
    product_name = models.CharField(max_length=255)  # Price/Name snapshot
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)  # Price snapshot from DB
    quantity = models.PositiveIntegerField()
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'order_items'
        verbose_name = 'Order Item'
        verbose_name_plural = 'Order Items'

    def __str__(self):
        return f"{self.quantity} x {self.product_name} in Order #{self.order_id}"
