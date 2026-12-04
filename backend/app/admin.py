from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from app.models import (
    User, Category, Product, Cart, CartItem, Order, OrderItem, Payment
)


# Cấu hình trang quản trị Django Admin cho toàn bộ model hệ thống
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('id', 'name', 'email', 'role', 'status', 'is_staff', 'created_at')
    list_filter = ('role', 'status', 'is_staff')
    search_fields = ('email', 'name')
    ordering = ('-created_at',)
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('name',)}),
        ('Permissions & Roles', {'fields': ('role', 'status', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'password1', 'password2', 'role', 'status'),
        }),
    )


# Quản lý danh mục sản phẩm trên Admin
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'slug', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


# Quản lý sản phẩm và tự động tạo slug từ tên
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'category', 'price', 'status', 'created_at')
    list_filter = ('category', 'status')
    search_fields = ('name', 'slug', 'description')
    prepopulated_fields = {'slug': ('name',)}


# Hiển thị danh sách món trong giỏ hàng dạng bảng lồng nhau
class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


# Quản lý giỏ hàng kèm danh sách món inline
@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'created_at', 'updated_at')
    search_fields = ('user__email', 'user__name')
    inlines = [CartItemInline]


# Hiển thị chi tiết sản phẩm trong đơn hàng (chỉ đọc)
class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_name', 'unit_price', 'quantity', 'subtotal')


# Quản lý đơn hàng và lọc theo trạng thái/ngày tạo
@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer_name', 'customer_phone', 'status', 'total_amount', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('id', 'customer_name', 'customer_phone', 'user__email')
    inlines = [OrderItemInline]


# Quản lý giao dịch thanh toán của đơn hàng
@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'method', 'status', 'amount', 'transaction_reference', 'paid_at', 'created_at')
    list_filter = ('method', 'status', 'created_at')
    search_fields = ('order__id', 'transaction_reference')
