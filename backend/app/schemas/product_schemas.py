from rest_framework import serializers
from app.models import Product, ProductStatus, Category
from app.schemas.category_schemas import CategorySerializer

class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(source='category.id', read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'category_id', 'category', 'name', 'slug', 'description', 'price', 'image_url', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    category_id = serializers.IntegerField(required=True)
    name = serializers.CharField(max_length=255, required=True)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True, default="")
    price = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    image_url = serializers.CharField(required=False, allow_blank=True, allow_null=True, default="")
    status = serializers.ChoiceField(choices=ProductStatus.choices, default=ProductStatus.ACTIVE)

    def validate_category_id(self, value):
        if not Category.objects.filter(id=value).exists():
            raise serializers.ValidationError("Danh mục không tồn tại.")
        return value

    def validate_name(self, value):
        name = value.strip()
        if not name:
            raise serializers.ValidationError("Tên sản phẩm không được để trống.")
        return name

    class Meta:
        model = Product
        fields = ['category_id', 'name', 'description', 'price', 'image_url', 'status']
