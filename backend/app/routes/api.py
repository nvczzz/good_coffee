from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from app.controllers.health_controller import health_check
from app.controllers.auth_controller import register, login, current_user, logout
from app.controllers.test_auth_controller import customer_only_test, admin_only_test, order_owner_test
from app.controllers.category_controller import list_categories, create_category, update_category, delete_category
from app.controllers.product_controller import list_products, get_product, create_product, update_product, delete_product

urlpatterns = [
    # Health check endpoints
    path('health/', health_check, name='api_health_check_slash'),
    path('health', health_check, name='api_health_check'),

    # Auth endpoints
    path('auth/register/', register, name='api_auth_register_slash'),
    path('auth/register', register, name='api_auth_register'),
    path('auth/login/', login, name='api_auth_login_slash'),
    path('auth/login', login, name='api_auth_login'),
    path('auth/me/', current_user, name='api_auth_me_slash'),
    path('auth/me', current_user, name='api_auth_me'),
    path('auth/logout/', logout, name='api_auth_logout_slash'),
    path('auth/logout', logout, name='api_auth_logout'),

    # Category endpoints
    path('categories/', list_categories, name='api_categories_list_slash'),
    path('categories', list_categories, name='api_categories_list'),
    path('admin/categories/', create_category, name='api_admin_categories_create_slash'),
    path('admin/categories', create_category, name='api_admin_categories_create'),
    path('admin/categories/<int:category_id>/', update_category, name='api_admin_categories_update_slash'),
    path('admin/categories/<int:category_id>', update_category, name='api_admin_categories_update'),
    path('admin/categories/<int:category_id>/delete/', delete_category, name='api_admin_categories_delete_slash'),
    path('admin/categories/<int:category_id>', delete_category, name='api_admin_categories_delete'),

    # Product endpoints
    path('products/', list_products, name='api_products_list_slash'),
    path('products', list_products, name='api_products_list'),
    path('products/<int:product_id>/', get_product, name='api_products_detail_slash'),
    path('products/<int:product_id>', get_product, name='api_products_detail'),
    path('admin/products/', create_product, name='api_admin_products_create_slash'),
    path('admin/products', create_product, name='api_admin_products_create'),
    path('admin/products/<int:product_id>/', update_product, name='api_admin_products_update_slash'),
    path('admin/products/<int:product_id>', update_product, name='api_admin_products_update'),
    path('admin/products/<int:product_id>/delete/', delete_product, name='api_admin_products_delete_slash'),
    path('admin/products/<int:product_id>', delete_product, name='api_admin_products_delete'),

    # Authorization Test endpoints
    path('test/customer-only/', customer_only_test, name='api_test_customer_only'),
    path('test/admin-only/', admin_only_test, name='api_test_admin_only'),
    path('test/order-owner/<int:order_id>/', order_owner_test, name='api_test_order_owner'),

    # OpenAPI Schema & Interactive Swagger Documentation
    path('schema/', SpectacularAPIView.as_view(), name='schema'),
    path('docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]

