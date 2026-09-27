from django.test import TestCase, Client
from django.db import connection
from django.core.management import call_command
import rest_framework

class DjangoDRFFoundationTestCase(TestCase):
    def setUp(self):
        self.client = Client()

    def test_01_django_project_starts(self):
        """Verify Django settings and project initialization"""
        from django.conf import settings
        self.assertTrue(settings.SECRET_KEY is not None)
        self.assertIn('app', settings.INSTALLED_APPS)

    def test_02_drf_loads(self):
        """Verify Django REST Framework is loaded and configured"""
        self.assertTrue(hasattr(rest_framework, '__version__'))
        from django.conf import settings
        self.assertIn('rest_framework', settings.INSTALLED_APPS)
        self.assertIn('drf_spectacular', settings.INSTALLED_APPS)

    def test_03_health_check_endpoint(self):
        """Verify GET /api/health/ returns expected JSON response"""
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            "success": True,
            "data": {
                "status": "ok"
            }
        })

    def test_04_database_connection(self):
        """Verify Database connection executes clean SQL queries"""
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            row = cursor.fetchone()
            self.assertEqual(row[0], 1)

    def test_05_django_migrations(self):
        """Verify Django migrations command executes cleanly"""
        call_command('showmigrations', verbosity=0)
