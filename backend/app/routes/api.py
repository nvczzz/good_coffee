from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from app.controllers.health_controller import health_check
from app.controllers.auth_controller import (
    register,
    login,
    refresh_token,
    current_user,
    change_password,
    forgot_password,
    reset_password,
    verify_email,
    resend_verification,
    login_history,
    logout,
    google_login,
    google_config,
)
from app.controllers.test_auth_controller import customer_only_test, admin_only_test, order_owner_test
from app.controllers.category_controller import list_categories, create_category, admin_category_detail
from app.controllers.product_controller import list_products, get_product, create_product, admin_product_detail, product_reviews, create_review_reply
from app.controllers.cart_controller import get_cart, add_cart_item, cart_item_detail
from app.controllers.order_controller import (
    orders_root,
    create_order,
    get_order,
    cancel_order,
    list_promos,
    validate_promo,
)
from app.controllers.payment_controller import (
    create_payment,
    get_payment,
    get_order_payments,
    process_payment,
    payment_webhook,
)
from app.controllers.admin_controller import (
    admin_stats,
    admin_list_orders,
    admin_get_order,
    admin_update_order_status,
)

# Định tuyến toàn bộ API REST (hỗ trợ cả có và không có dấu '/' ở cuối)
urlpatterns = [
    # Kiểm tra trạng thái hoạt động của hệ thống
    path('health/', health_check, name='api_health_check_slash'),
    path('health', health_check, name='api_health_check'),

    # Xác thực, đăng ký, JWT, đổi/quên mật khẩu và Google OAuth
    path('auth/register/', register, name='api_auth_register_slash'),
    path('auth/register', register, name='api_auth_register'),
    path('auth/login/', login, name='api_auth_login_slash'),
    path('auth/login', login, name='api_auth_login'),
    path('auth/refresh/', refresh_token, name='api_auth_refresh_slash'),
    path('auth/refresh', refresh_token, name='api_auth_refresh'),
    path('auth/me/', current_user, name='api_auth_me_slash'),
    path('auth/me', current_user, name='api_auth_me'),
    path('auth/change-password/', change_password, name='api_auth_change_password_slash'),
    path('auth/change-password', change_password, name='api_auth_change_password'),
    path('auth/forgot-password/', forgot_password, name='api_auth_forgot_password_slash'),
    path('auth/forgot-password', forgot_password, name='api_auth_forgot_password'),
    path('auth/reset-password/', reset_password, name='api_auth_reset_password_slash'),
    path('auth/reset-password', reset_password, name='api_auth_reset_password'),
    path('auth/verify-email/', verify_email, name='api_auth_verify_email_slash'),
    path('auth/verify-email', verify_email, name='api_auth_verify_email'),
    path('auth/resend-verification/', resend_verification, name='api_auth_resend_verification_slash'),
    path('auth/resend-verification', resend_verification, name='api_auth_resend_verification'),
    path('auth/login-history/', login_history, name='api_auth_login_history_slash'),
    path('auth/login-history', login_history, name='api_auth_login_history'),
    path('auth/logout/', logout, name='api_auth_logout_slash'),
    path('auth/logout', logout, name='api_auth_logout'),
    path('auth/google/', google_login, name='api_auth_google_slash'),
    path('auth/google', google_login, name='api_auth_google'),
    path('auth/google/config/', google_config, name='api_auth_google_config_slash'),
    path('auth/google/config', google_config, name='api_auth_google_config'),

    # Danh mục sản phẩm (công khai và quản trị)
    path('categories/', list_categories, name='api_categories_list_slash'),
    path('categories', list_categories, name='api_categories_list'),
    path('admin/categories/', create_category, name='api_admin_categories_create_slash'),
    path('admin/categories', create_category, name='api_admin_categories_create'),
    path('admin/categories/<int:category_id>/', admin_category_detail, name='api_admin_categories_detail_slash'),
    path('admin/categories/<int:category_id>', admin_category_detail, name='api_admin_categories_detail'),

    # Sản phẩm, đánh giá, phản hồi đánh giá và quản trị sản phẩm
    path('products/', list_products, name='api_products_list_slash'),
    path('products', list_products, name='api_products_list'),
    path('products/<int:product_id>/', get_product, name='api_products_detail_slash'),
    path('products/<int:product_id>', get_product, name='api_products_detail'),
    path('products/<int:product_id>/reviews/', product_reviews, name='api_products_reviews_slash'),
    path('products/<int:product_id>/reviews', product_reviews, name='api_products_reviews'),
    path('products/<int:product_id>/reviews/<int:review_id>/replies/', create_review_reply, name='api_products_review_replies_slash'),
    path('products/<int:product_id>/reviews/<int:review_id>/replies', create_review_reply, name='api_products_review_replies'),
    path('admin/products/', create_product, name='api_admin_products_create_slash'),
    path('admin/products', create_product, name='api_admin_products_create'),
    path('admin/products/<int:product_id>/', admin_product_detail, name='api_admin_products_detail_slash'),
    path('admin/products/<int:product_id>', admin_product_detail, name='api_admin_products_detail'),

    # Giỏ hàng của người dùng hiện tại
    path('cart/', get_cart, name='api_cart_get_slash'),
    path('cart', get_cart, name='api_cart_get'),
    path('cart/items/', add_cart_item, name='api_cart_items_add_slash'),
    path('cart/items', add_cart_item, name='api_cart_items_add'),
    path('cart/items/<int:item_id>/', cart_item_detail, name='api_cart_items_detail_slash'),
    path('cart/items/<int:item_id>', cart_item_detail, name='api_cart_items_detail'),

    # Đơn hàng khách hàng và mã khuyến mãi
    path('orders/', orders_root, name='api_orders_root_slash'),
    path('orders', orders_root, name='api_orders_root'),
    path('orders/create/', create_order, name='api_orders_create_slash'),
    path('orders/create', create_order, name='api_orders_create'),
    path('orders/<int:order_id>/', get_order, name='api_orders_detail_slash'),
    path('orders/<int:order_id>', get_order, name='api_orders_detail'),
    path('orders/<int:order_id>/cancel/', cancel_order, name='api_orders_cancel_slash'),
    path('orders/<int:order_id>/cancel', cancel_order, name='api_orders_cancel'),
    path('orders/<int:order_id>/payments/', get_order_payments, name='api_order_payments_slash'),
    path('orders/<int:order_id>/payments', get_order_payments, name='api_order_payments'),
    path('promos/', list_promos, name='api_promos_list_slash'),
    path('promos', list_promos, name='api_promos_list'),
    path('promos/validate/', validate_promo, name='api_promos_validate_slash'),
    path('promos/validate', validate_promo, name='api_promos_validate'),

    # Thống kê và quản lý đơn hàng phía Admin
    path('admin/stats/', admin_stats, name='api_admin_stats_slash'),
    path('admin/stats', admin_stats, name='api_admin_stats'),
    path('admin/orders/', admin_list_orders, name='api_admin_orders_list_slash'),
    path('admin/orders', admin_list_orders, name='api_admin_orders_list'),
    path('admin/orders/<int:order_id>/', admin_get_order, name='api_admin_orders_detail_slash'),
    path('admin/orders/<int:order_id>', admin_get_order, name='api_admin_orders_detail'),
    path('admin/orders/<int:order_id>/status/', admin_update_order_status, name='api_admin_orders_status_slash'),
    path('admin/orders/<int:order_id>/status', admin_update_order_status, name='api_admin_orders_status'),

    # Tạo, xử lý thanh toán và nhận webhook từ cổng thanh toán
    path('payments/', create_payment, name='api_payments_create_slash'),
    path('payments', create_payment, name='api_payments_create'),
    path('payments/<int:payment_id>/', get_payment, name='api_payments_detail_slash'),
    path('payments/<int:payment_id>', get_payment, name='api_payments_detail'),
    path('payments/<int:payment_id>/process/', process_payment, name='api_payments_process_slash'),
    path('payments/<int:payment_id>/process', process_payment, name='api_payments_process'),
    path('payments/webhook/', payment_webhook, name='api_payments_webhook_slash'),
    path('payments/webhook', payment_webhook, name='api_payments_webhook'),

    # Endpoint kiểm thử phân quyền (chỉ dùng cho test/dev)
    path('test/customer-only/', customer_only_test, name='api_test_customer_only'),
    path('test/admin-only/', admin_only_test, name='api_test_admin_only'),
    path('test/order-owner/<int:order_id>/', order_owner_test, name='api_test_order_owner'),

    # Tài liệu OpenAPI Schema & giao diện Swagger UI
    path('schema/', SpectacularAPIView.as_view(), name='schema'),
    path('docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]
