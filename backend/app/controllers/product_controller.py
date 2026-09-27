from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
from django.core.paginator import Paginator, EmptyPage

from app.models import Product, ProductStatus
from app.schemas import ProductSerializer, ProductCreateUpdateSerializer
from app.auth.permissions import IsAdminUser


@api_view(['GET'])
@permission_classes([AllowAny])
def list_products(request):
    """
    Get paginated list of products.
    GET /api/products
    Query params: page, limit, search, category_id, status
    """
    page_number = request.query_params.get('page', 1)
    limit_number = request.query_params.get('limit', 20)
    search_query = request.query_params.get('search', None)
    category_id = request.query_params.get('category_id', None)
    status_filter = request.query_params.get('status', None)

    try:
        page = max(1, int(page_number))
    except (ValueError, TypeError):
        page = 1

    try:
        limit = min(100, max(1, int(limit_number)))
    except (ValueError, TypeError):
        limit = 20

    queryset = Product.objects.select_related('category').all().order_by('-created_at')

    # Filter by status
    if status_filter:
        if status_filter.upper() != 'ALL':
            queryset = queryset.filter(status=status_filter.upper())
    else:
        # Default behavior for public view: ACTIVE products only
        queryset = queryset.filter(status=ProductStatus.ACTIVE)

    # Filter by category_id
    if category_id:
        try:
            queryset = queryset.filter(category_id=int(category_id))
        except (ValueError, TypeError):
            pass

    # Filter by search term
    if search_query:
        search_term = search_query.strip()
        if search_term:
            queryset = queryset.filter(
                Q(name__icontains=search_term) | Q(description__icontains=search_term)
            )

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
    # Reload with select_related for serializer output
    product = Product.objects.select_related('category').get(id=product.id)
    return Response({
        "success": True,
        "data": ProductSerializer(product).data
    }, status=status.HTTP_201_CREATED)


@api_view(['PATCH', 'PUT'])
@permission_classes([IsAdminUser])
def update_product(request, product_id):
    """
    Update product details (Admin only).
    PATCH/PUT /api/admin/products/{product_id}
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


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_product(request, product_id):
    """
    Deactivate or delete product (Admin only).
    DELETE /api/admin/products/{product_id}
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

    # Deactivate product (soft delete pattern for menu items to preserve order history)
    product.status = ProductStatus.INACTIVE
    product.save()

    return Response({
        "success": True,
        "data": {
            "message": "Sản phẩm đã được chuyển sang trạng thái INACTIVE.",
            "product": ProductSerializer(product).data
        }
    }, status=status.HTTP_200_OK)
