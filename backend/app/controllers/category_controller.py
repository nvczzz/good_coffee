from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from app.models import Category, CategoryStatus
from app.schemas import CategorySerializer, CategoryCreateUpdateSerializer
from app.auth.permissions import IsAdminUser


@api_view(['GET'])
@permission_classes([AllowAny])
def list_categories(request):
    """
    Get list of categories.
    GET /api/categories
    Supports query parameter: ?status=ACTIVE or ALL
    """
    status_filter = request.query_params.get('status', None)
    
    # If not admin or explicit filter isn't requested, default to ACTIVE for public view
    if status_filter:
        if status_filter.upper() == 'ALL':
            queryset = Category.objects.all().order_by('name')
        else:
            queryset = Category.objects.filter(status=status_filter.upper()).order_by('name')
    else:
        # Default behavior: show active categories
        queryset = Category.objects.filter(status=CategoryStatus.ACTIVE).order_by('name')
        
    serializer = CategorySerializer(queryset, many=True)
    return Response({
        "success": True,
        "data": serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def create_category(request):
    """
    Create a new category (Admin only).
    POST /api/admin/categories
    """
    serializer = CategoryCreateUpdateSerializer(data=request.data)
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

    category = serializer.save()
    return Response({
        "success": True,
        "data": CategorySerializer(category).data
    }, status=status.HTTP_201_CREATED)


@api_view(['PATCH', 'PUT'])
@permission_classes([IsAdminUser])
def update_category(request, category_id):
    """
    Update category details (Admin only).
    PATCH/PUT /api/admin/categories/{category_id}
    """
    try:
        category = Category.objects.get(id=category_id)
    except Category.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy danh mục."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    serializer = CategoryCreateUpdateSerializer(category, data=request.data, partial=True)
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

    category = serializer.save()
    return Response({
        "success": True,
        "data": CategorySerializer(category).data
    }, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_category(request, category_id):
    """
    Delete or deactivate category (Admin only).
    DELETE /api/admin/categories/{category_id}
    """
    try:
        category = Category.objects.get(id=category_id)
    except Category.DoesNotExist:
        return Response({
            "success": False,
            "error": {
                "code": "NOT_FOUND",
                "message": "Không tìm thấy danh mục."
            }
        }, status=status.HTTP_404_NOT_FOUND)

    # Check if category has associated products
    if category.products.exists():
        category.status = CategoryStatus.INACTIVE
        category.save()
        return Response({
            "success": True,
            "data": {
                "message": "Danh mục đã được chuyên sang trạng thái INACTIVE do đang chứa sản phẩm.",
                "category": CategorySerializer(category).data
            }
        }, status=status.HTTP_200_OK)
    
    category.delete()
    return Response({
        "success": True,
        "data": {
            "message": "Đã xóa danh mục thành công."
        }
    }, status=status.HTTP_200_OK)
