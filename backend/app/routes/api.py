from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from app.controllers.health_controller import health_check
from app.controllers.auth_controller import register, login, current_user, logout
from app.controllers.test_auth_controller import customer_only_test, admin_only_test, order_owner_test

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

    # Authorization Test endpoints
    path('test/customer-only/', customer_only_test, name='api_test_customer_only'),
    path('test/admin-only/', admin_only_test, name='api_test_admin_only'),
    path('test/order-owner/<int:order_id>/', order_owner_test, name='api_test_order_owner'),

    # OpenAPI Schema & Interactive Swagger Documentation
    path('schema/', SpectacularAPIView.as_view(), name='schema'),
    path('docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]
