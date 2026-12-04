from django.contrib import admin
from django.urls import path, include

# Định tuyến gốc của dự án: Django Admin và toàn bộ API dưới tiền tố /api/
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('app.routes.api')),
]
