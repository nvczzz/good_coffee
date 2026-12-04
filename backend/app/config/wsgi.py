import os
from django.core.wsgi import get_wsgi_application

# Cấu hình WSGI cho triển khai đồng bộ (Gunicorn/uWSGI)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.config.settings')

application = get_wsgi_application()
