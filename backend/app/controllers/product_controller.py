from decimal import Decimal, InvalidOperation

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Avg, Count, F, Q
from django.db.models.functions import Lower
from django.core.paginator import Paginator, EmptyPage

from app.models import Product, ProductStatus, ProductReview, ReviewReply, OrderItem, OrderStatus
from app.schemas import (
    ProductSerializer,
    ProductCreateUpdateSerializer,
    ProductReviewSerializer,
    ProductReviewCreateSerializer,
    ReviewReplySerializer,
    ReviewReplyCreateSerializer,
)
from app.auth.permissions import IsAdminUser


def _is_truthy(val):
    return str(val or '').strip().lower() in ('true', '1', 'yes')


def _parse_decimal(val):
    if val is None or str(val).strip() == '':
        return None
    try:
        parsed = Decimal(str(val).strip())
        return parsed if parsed >= 0 else None
    except (InvalidOperation, ValueError, TypeError):
        return None


@api_view(['GET'])
@permission_classes([AllowAny])
def list_products(request):
    """
    Get paginated list of products with multi-criteria filtering & sorting.
    GET /api/products
    Query params:
      page, limit, search, category_id, status,
      min_price, max_price, is_bestseller, is_new, on_sale, sort
    """
    page_number = request.query_params.get('page', 1)
    limit_number = request.query_params.get('limit', 20)
    search_query = request.query_params.get('search', None)
    category_id = request.query_params.get('category_id', None)
    status_filter = request.query_params.get('status', None)
    min_price = _parse_decimal(request.query_params.get('min_price'))
    max_price = _parse_decimal(request.query_params.get('max_price'))
    only_bestseller = _is_truthy(request.query_params.get('is_bestseller'))
    only_new = _is_truthy(request.query_params.get('is_new'))
    only_on_sale = _is_truthy(request.query_params.get('on_sale'))
    sort_by = (request.query_params.get('sort') or 'default').strip().lower()

    try:
        page = max(1, int(page_number))
    except (ValueError, TypeError):
        page = 1

    try:
        limit = min(100, max(1, int(limit_number)))
    except (ValueError, TypeError):
        limit = 20

    queryset = Product.objects.select_related('category').annotate(
        average_rating=Avg('reviews__rating'),
        total_reviews=Count('reviews'),
    )

    # Filter by status
    if status_filter:
        if status_filter.upper() != 'ALL':
            queryset = queryset.filter(status=status_filter.upper())
    else:
        queryset = queryset.filter(status=ProductStatus.ACTIVE)

    # Filter by category_id
    if category_id:
        try:
            queryset = queryset.filter(category_id=int(category_id))
        except (ValueError, TypeError):
            pass

    # Filter by price range
    if min_price is not None:
        queryset = queryset.filter(price__gte=min_price)
    if max_price is not None:
        queryset = queryset.filter(price__lte=max_price)

    # Filter by bestseller, new, and promotion flags
    if only_bestseller:
        queryset = queryset.filter(is_bestseller=True)
    if only_new:
        queryset = queryset.filter(is_new=True)
    if only_on_sale:
        queryset = queryset.filter(original_price__isnull=False, original_price__gt=F('price'))

    # Filter by search term (supporting multi-case matching for Vietnamese accents on all databases)
    if search_query:
        search_term = search_query.strip()
        if search_term:
            queryset = queryset.filter(
                Q(name__icontains=search_term) |
                Q(name__icontains=search_term.title()) |
                Q(name__icontains=search_term.lower()) |
                Q(name__icontains=search_term.upper()) |
                Q(description__icontains=search_term) |
                Q(description__icontains=search_term.title())
            )

    # Apply ordering
    if sort_by == 'newest':
        queryset = queryset.order_by('-created_at', '-id')
    elif sort_by == 'price_asc':
        queryset = queryset.order_by('price', 'id')
    elif sort_by == 'price_desc':
        queryset = queryset.order_by('-price', 'id')
    elif sort_by == 'name_asc':
        queryset = queryset.order_by(Lower('name'), 'id')
    elif sort_by == 'name_desc':
        queryset = queryset.order_by(Lower('name').desc(), 'id')
    else:
        queryset = queryset.order_by('id')

    paginator = Paginator(queryset, limit)
    total_items = paginator.count
    total_pages = paginator.num_pages

    try:
        products_page = paginator.page(page)
    except EmptyPage:
        products_page = []

    serializer = ProductSerializer(products_page, many=True)

    return Response({
        "success": True,
        "data": {
            "items": serializer.data,
            "total": total_items,
            "page": page,
            "limit": limit,
            "total_pages": total_pages
        }
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_product(request, product_id):
    """
    Get single product details.
    GET /api/products/{product_id}
    """
    try:
        product = Product.objects.select_related('category').get(id=product_id)
    except Product.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy sản phẩm."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    return Response({
        "success": True,
        "data": ProductSerializer(product).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def create_product(request):
    """
    Create a new product (Admin only).
    POST /api/admin/products
    """
    serializer = ProductCreateUpdateSerializer(data=request.data)
    if not serializer.is_valid():
        error_messages = []
        for field, errors in serializer.errors.items():
            error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(error_messages)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    product = serializer.save()
    product = Product.objects.select_related('category').get(id=product.id)
    return Response({
        "success": True,
        "data": ProductSerializer(product).data
    }, status=status.HTTP_201_CREATED)


@api_view(['PATCH', 'PUT', 'DELETE'])
@permission_classes([IsAdminUser])
def admin_product_detail(request, product_id):
    """
    Update or deactivate/delete product details (Admin only).
    PATCH/PUT/DELETE /api/admin/products/{product_id}
    """
    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy sản phẩm."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        product.status = ProductStatus.INACTIVE
        product.save()
        return Response({
            "success": True,
            "data": {
                "message": "Sản phẩm đã được chuyển sang trạng thái INACTIVE.",
                "product": ProductSerializer(product).data
            }
        }, status=status.HTTP_200_OK)

    # PATCH or PUT update
    serializer = ProductCreateUpdateSerializer(product, data=request.data, partial=True)
    if not serializer.is_valid():
        error_messages = []
        for field, errors in serializer.errors.items():
            error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(error_messages)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    product = serializer.save()
    product = Product.objects.select_related('category').get(id=product.id)
    return Response({
        "success": True,
        "data": ProductSerializer(product).data
    }, status=status.HTTP_200_OK)


def _compute_review_summary(product):
    qs = ProductReview.objects.filter(product=product)
    agg = qs.aggregate(total=Count('id'), avg=Avg('rating'))
    counts_raw = qs.values('rating').annotate(c=Count('id'))
    breakdown = {str(star): 0 for star in range(1, 6)}
    for row in counts_raw:
        breakdown[str(row['rating'])] = row['c']
    total = agg['total'] or 0
    avg = round(float(agg['avg'] or 0), 1)
    return {
        'total_reviews': total,
        'average_rating': avg,
        'breakdown': breakdown,
    }


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def product_reviews(request, product_id):
    """
    List or submit customer reviews for a product.
    GET / POST /api/products/{product_id}/reviews/
    """
    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy sản phẩm."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        sort_by = (request.query_params.get('sort') or 'newest').strip().lower()
        rating_filter = request.query_params.get('rating')

        reviews_qs = ProductReview.objects.filter(product=product).prefetch_related('replies')
        if rating_filter:
            try:
                rating_val = int(rating_filter)
                if 1 <= rating_val <= 5:
                    reviews_qs = reviews_qs.filter(rating=rating_val)
            except (ValueError, TypeError):
                pass

        if sort_by == 'oldest':
            reviews_qs = reviews_qs.order_by('created_at', 'id')
        else:
            reviews_qs = reviews_qs.order_by('-created_at', '-id')

        return Response({
            "success": True,
            "data": {
                "summary": _compute_review_summary(product),
                "items": ProductReviewSerializer(reviews_qs[:50], many=True).data,
            }
        }, status=status.HTTP_200_OK)

    serializer = ProductReviewCreateSerializer(data=request.data)
    if not serializer.is_valid():
        error_messages = []
        for field, errors in serializer.errors.items():
            error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(error_messages)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = request.user if getattr(request, 'user', None) and request.user.is_authenticated else None
    verified = False
    if user:
        verified = OrderItem.objects.filter(
            order__user=user,
            product=product,
            order__status__in=[
                OrderStatus.CONFIRMED,
                OrderStatus.PREPARING,
                OrderStatus.READY,
                OrderStatus.COMPLETED,
            ],
        ).exists()

    review = ProductReview.objects.create(
        product=product,
        user=user,
        reviewer_name=serializer.validated_data['reviewer_name'],
        reviewer_phone=(serializer.validated_data.get('reviewer_phone') or '').strip(),
        reviewer_email=(serializer.validated_data.get('reviewer_email') or '').strip(),
        rating=serializer.validated_data['rating'],
        comment=serializer.validated_data['comment'],
        is_verified_purchase=verified,
    )

    return Response({
        "success": True,
        "data": {
            "review": ProductReviewSerializer(review).data,
            "summary": _compute_review_summary(product),
        }
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def create_review_reply(request, product_id, review_id):
    """
    Submit a reply to a product review.
    POST /api/products/{product_id}/reviews/{review_id}/replies/
    """
    try:
        review = ProductReview.objects.get(id=review_id, product_id=product_id)
    except ProductReview.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy đánh giá."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    serializer = ReviewReplyCreateSerializer(data=request.data)
    if not serializer.is_valid():
        error_messages = []
        for field, errors in serializer.errors.items():
            error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
        return Response({
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(error_messages)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    user = request.user if getattr(request, 'user', None) and request.user.is_authenticated else None
    is_staff = bool(user and getattr(user, 'role', None) == 'ADMIN')

    reply = ReviewReply.objects.create(
        review=review,
        user=user,
        author_name=serializer.validated_data['author_name'],
        is_staff_reply=is_staff,
        comment=serializer.validated_data['comment'],
    )

    return Response({
        "success": True,
        "data": ReviewReplySerializer(reply).data,
    }, status=status.HTTP_201_CREATED)
