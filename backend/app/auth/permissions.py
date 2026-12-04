from rest_framework.permissions import BasePermission

# Chỉ cho phép người dùng đã đăng nhập và tài khoản đang hoạt động (ACTIVE)
class IsAuthenticatedUser(BasePermission):
    """
    Allows access only to authenticated active users.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and getattr(request.user, 'status', 'ACTIVE') == 'ACTIVE')

# Chỉ cho phép tài khoản có vai trò ADMIN và đang ACTIVE
class IsAdminUser(BasePermission):
    """
    Allows access only to users with ADMIN role.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'status', 'ACTIVE') == 'ACTIVE' and
            getattr(request.user, 'role', None) == 'ADMIN'
        )

# Chỉ cho phép tài khoản có vai trò CUSTOMER và đang ACTIVE
class IsCustomerUser(BasePermission):
    """
    Allows access only to users with CUSTOMER role.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'status', 'ACTIVE') == 'ACTIVE' and
            getattr(request.user, 'role', None) == 'CUSTOMER'
        )

# Quyền cấp đối tượng: chỉ cho phép chủ sở hữu bản ghi hoặc ADMIN truy cập
class IsOwnerOrAdmin(BasePermission):
    """
    Object-level permission to only allow owners of an object or admins to view/edit it.
    """
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        
        if getattr(request.user, 'role', None) == 'ADMIN':
            return True
        
        # Kiểm tra quyền sở hữu qua user_id, user hoặc chính id người dùng
        if hasattr(obj, 'user_id'):
            return obj.user_id == request.user.id
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'id'):
            return obj.id == request.user.id
        
        return False
