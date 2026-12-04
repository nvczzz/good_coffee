import os
from django.core.asgi import get_asgi_application

# Cấu hình ASGI để chạy Django bất đồng bộ
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.config.settings')

application = get_asgi_application()
