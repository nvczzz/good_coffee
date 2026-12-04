from rest_framework import serializers
from app.models import Order, OrderItem, OrderStatus


# Schema chi tiết từng món trong đơn hàng
class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source='product.id', read_only=True, allow_null=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product_id', 'product_name', 'unit_price', 'quantity', 'subtotal', 'created_at']
        read_only_fields = ['id', 'product_id', 'product_name', 'unit_price', 'quantity', 'subtotal', 'created_at']


# Schema trả về thông tin đầy đủ của đơn hàng
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'user_id', 'status', 'subtotal', 'discount', 'shipping_fee', 'total_amount',
            'customer_name', 'customer_phone', 'customer_address', 'note', 'items', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user_id', 'status', 'subtotal', 'discount', 'shipping_fee', 'total_amount',
            'items', 'created_at', 'updated_at'
        ]


# Schema từng món khi tạo đơn hàng trực tiếp
class OrderCreateItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(required=True)
    quantity = serializers.IntegerField(required=True, min_value=1)


# Schema tạo đơn hàng mới, validate thông tin người nhận bắt buộc
class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=255, required=True)
    customer_phone = serializers.CharField(max_length=50, required=True)
    customer_address = serializers.CharField(required=True, allow_blank=False)
    note = serializers.CharField(required=False, allow_blank=True, default='')
    promo_code = serializers.CharField(required=False, allow_blank=True, default='')
    items = OrderCreateItemSerializer(many=True, required=False)

    def validate_customer_name(self, value):
        name = value.strip()
        if not name:
            raise serializers.ValidationError("Vui lòng nhập họ và tên nhận hàng.")
        return name

    def validate_customer_phone(self, value):
        phone = value.strip()
        if not phone or len(phone) < 8:
            raise serializers.ValidationError("Vui lòng nhập số điện thoại hợp lệ (tối thiểu 8 chữ số).")
        return phone

    def validate_customer_address(self, value):
        address = value.strip()
        if not address:
            raise serializers.ValidationError("Vui lòng nhập địa chỉ giao hàng.")
        return address


# Schema cập nhật trạng thái đơn hàng phía Admin
class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=OrderStatus.choices, required=True)
