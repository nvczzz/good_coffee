from django.db.models import Avg
from rest_framework import serializers
from app.models import Product, ProductStatus, ProductReview, ReviewReply, Category
from app.schemas.category_schemas import CategorySerializer

# Schema trả về thông tin sản phẩm kèm điểm đánh giá trung bình và tổng lượt đánh giá
class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(source='category.id', read_only=True)
    is_on_sale = serializers.BooleanField(read_only=True)
    average_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()

    def get_average_rating(self, obj):
        val = getattr(obj, 'average_rating', None)
        if val is None:
            val = obj.reviews.aggregate(avg=Avg('rating'))['avg']
        return round(float(val or 0), 1)

    def get_total_reviews(self, obj):
        val = getattr(obj, 'total_reviews', None)
        if val is None:
            return obj.reviews.count()
        return int(val or 0)

    class Meta:
        model = Product
        fields = [
            'id',
            'category_id',
            'category',
            'name',
            'slug',
            'description',
            'price',
            'original_price',
            'is_bestseller',
            'is_new',
            'is_on_sale',
            'average_rating',
            'total_reviews',
            'image_url',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'is_on_sale', 'average_rating', 'total_reviews', 'created_at', 'updated_at']


# Schema tạo/cập nhật sản phẩm, kiểm tra danh mục tồn tại và giá gốc > giá bán
class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    category_id = serializers.IntegerField(required=True)
    name = serializers.CharField(max_length=255, required=True)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True, default="")
    price = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    original_price = serializers.DecimalField(
        max_digits=12, decimal_places=2, min_value=0, required=False, allow_null=True, default=None
    )
    is_bestseller = serializers.BooleanField(required=False, default=False)
    is_new = serializers.BooleanField(required=False, default=False)
    image_url = serializers.CharField(required=False, allow_blank=True, allow_null=True, default="")
    status = serializers.ChoiceField(choices=ProductStatus.choices, default=ProductStatus.ACTIVE)

    def to_internal_value(self, data):
        if isinstance(data, dict) and data.get('original_price') == '':
            data = {**data, 'original_price': None}
        return super().to_internal_value(data)

    def validate_category_id(self, value):
        if not Category.objects.filter(id=value).exists():
            raise serializers.ValidationError("Danh mục không tồn tại.")
        return value

    def validate_name(self, value):
        name = value.strip()
        if not name:
            raise serializers.ValidationError("Tên sản phẩm không được để trống.")
        return name

    def validate(self, attrs):
        price = attrs.get('price', getattr(self.instance, 'price', None))
        original_price = attrs.get('original_price', getattr(self.instance, 'original_price', None))
        if original_price is not None and price is not None and original_price <= price:
            raise serializers.ValidationError({
                'original_price': "Giá gốc phải lớn hơn giá bán hiện tại để áp dụng khuyến mãi."
            })
        return attrs

    class Meta:
        model = Product
        fields = [
            'category_id',
            'name',
            'description',
            'price',
            'original_price',
            'is_bestseller',
            'is_new',
            'image_url',
            'status',
        ]


# Schema hiển thị phản hồi của đánh giá sản phẩm
class ReviewReplySerializer(serializers.ModelSerializer):
    class Meta:
        model = ReviewReply
        fields = [
            'id',
            'review_id',
            'author_name',
            'is_staff_reply',
            'comment',
            'created_at',
        ]
        read_only_fields = fields


# Schema tạo phản hồi mới cho đánh giá
class ReviewReplyCreateSerializer(serializers.Serializer):
    author_name = serializers.CharField(max_length=120, min_length=2, required=True)
    comment = serializers.CharField(max_length=2000, min_length=2, required=True)

    def validate_author_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Họ và tên phải có ít nhất 2 ký tự.")
        return cleaned

    def validate_comment(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Vui lòng nhập nội dung trả lời.")
        return cleaned


# Schema hiển thị đánh giá sản phẩm kèm danh sách phản hồi
class ProductReviewSerializer(serializers.ModelSerializer):
    replies = ReviewReplySerializer(many=True, read_only=True)

    class Meta:
        model = ProductReview
        fields = [
            'id',
            'product_id',
            'reviewer_name',
            'rating',
            'comment',
            'is_verified_purchase',
            'replies',
            'created_at',
        ]
        read_only_fields = fields


# Schema gửi đánh giá mới cho sản phẩm (1-5 sao)
class ProductReviewCreateSerializer(serializers.Serializer):
    reviewer_name = serializers.CharField(max_length=120, min_length=2, required=True)
    reviewer_phone = serializers.CharField(max_length=30, required=False, allow_blank=True, default='')
    reviewer_email = serializers.EmailField(max_length=255, required=False, allow_blank=True, default='')
    rating = serializers.IntegerField(min_value=1, max_value=5, required=True)
    comment = serializers.CharField(max_length=2000, min_length=3, required=True)

    def validate_reviewer_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Họ và tên phải có ít nhất 2 ký tự.")
        return cleaned

    def validate_comment(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Vui lòng nhập nội dung đánh giá (ít nhất 3 ký tự).")
        return cleaned
