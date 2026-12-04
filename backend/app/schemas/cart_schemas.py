from rest_framework import serializers
from app.models import Cart, CartItem, Product, ProductStatus
from app.schemas.product_schemas import ProductSerializer


# Schema hiển thị từng dòng sản phẩm trong giỏ hàng
class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.IntegerField(source='product.id', read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'product_id', 'product', 'quantity', 'subtotal', 'created_at', 'updated_at']
        read_only_fields = ['id', 'product_id', 'product', 'subtotal', 'created_at', 'updated_at']


# Schema thêm sản phẩm vào giỏ, kiểm tra sản phẩm tồn tại và đang ACTIVE
class CartItemCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(required=True)
    quantity = serializers.IntegerField(required=False, default=1, min_value=1)

    def validate_product_id(self, value):
        try:
            product = Product.objects.get(id=value)
        except Product.DoesNotExist:
            raise serializers.ValidationError("Sản phẩm không tồn tại.")

        if product.status != ProductStatus.ACTIVE:
            raise serializers.ValidationError("Sản phẩm hiện đang tạm ngưng phục vụ.")
        return value


# Schema cập nhật số lượng món trong giỏ (0 sẽ xóa món)
class CartItemUpdateSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(required=True, min_value=0)


# Schema giỏ hàng tổng hợp kèm tổng số lượng và tạm tính
class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'user_id', 'items', 'total_items', 'subtotal', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user_id', 'items', 'total_items', 'subtotal', 'created_at', 'updated_at']

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_subtotal(self, obj):
        return sum(item.subtotal for item in obj.items.all())
