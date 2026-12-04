from rest_framework import serializers
from app.models import Category, CategoryStatus

# Schema trả về thông tin danh mục sản phẩm
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

# Schema tạo/cập nhật danh mục và kiểm tra tên không rỗng
class CategoryCreateUpdateSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=255, required=True)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True, default="")
    status = serializers.ChoiceField(choices=CategoryStatus.choices, default=CategoryStatus.ACTIVE)

    def validate_name(self, value):
        name = value.strip()
        if not name:
            raise serializers.ValidationError("Tên danh mục không được để trống.")
        return name

    class Meta:
        model = Category
        fields = ['name', 'description', 'status']
