from django.test import TestCase, Client
from rest_framework import status
from app.models import User, RoleChoices, StatusChoices

class AuthenticationAuthorizationTestCase(TestCase):
    def setUp(self):
        self.client = Client()

        # Create test customer user
        self.customer_user = User.objects.create_user(
            email="customer@example.com",
            name="Test Customer",
            password="Password123!",
            role=RoleChoices.CUSTOMER
        )

        # Create test admin user
        self.admin_user = User.objects.create_user(
            email="admin@example.com",
            name="Test Admin",
            password="AdminPassword123!",
            role=RoleChoices.ADMIN
        )

        # Create blocked user
        self.blocked_user = User.objects.create_user(
            email="blocked@example.com",
            name="Blocked User",
            password="Password123!",
            role=RoleChoices.CUSTOMER,
            status=StatusChoices.BLOCKED
        )

    def get_jwt_header(self, email, password):
        login_res = self.client.post('/api/auth/login/', {
            'email': email,
            'password': password
        }, content_type='application/json')
        token = login_res.json()['data']['tokens']['access']
        return {'HTTP_AUTHORIZATION': f'Bearer {token}'}

    # ==================== REGISTER TESTS ====================

    def test_01_register_success(self):
        payload = {
            "name": "Nguyen Van A",
            "email": "nguyenvana@example.com",
            "password": "SecurePassword123"
        }
        res = self.client.post('/api/auth/register/', payload, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['user']['email'], "nguyenvana@example.com")
        self.assertEqual(data['data']['user']['role'], "CUSTOMER")
        self.assertIn('access', data['data']['tokens'])

    def test_02_register_duplicate_email(self):
        payload = {
            "name": "Duplicate User",
            "email": "customer@example.com",
            "password": "SecurePassword123"
        }
        res = self.client.post('/api/auth/register/', payload, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.json()['success'])
        self.assertEqual(res.json()['error']['code'], "VALIDATION_ERROR")

    def test_03_register_invalid_short_password(self):
        payload = {
            "name": "Short Pass User",
            "email": "shortpass@example.com",
            "password": "123"
        }
        res = self.client.post('/api/auth/register/', payload, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.json()['success'])

    def test_04_register_missing_required_field(self):
        payload = {
            "email": "missing@example.com",
            "password": "SecurePassword123"
        }
        res = self.client.post('/api/auth/register/', payload, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_05_register_cannot_self_promote_to_admin(self):
        payload = {
            "name": "Attempted Admin",
            "email": "attemptedadmin@example.com",
            "password": "SecurePassword123",
            "role": "ADMIN"
        }
        res = self.client.post('/api/auth/register/', payload, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.json()['data']['user']['role'], "CUSTOMER")

    # ==================== LOGIN TESTS ====================

    def test_06_login_success(self):
        res = self.client.post('/api/auth/login/', {
            'email': 'customer@example.com',
            'password': 'Password123!'
        }, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertIn('access', data['data']['tokens'])

    def test_07_login_wrong_password(self):
        res = self.client.post('/api/auth/login/', {
            'email': 'customer@example.com',
            'password': 'WrongPassword!'
        }, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(res.json()['success'])

    def test_08_login_user_not_found(self):
        res = self.client.post('/api/auth/login/', {
            'email': 'nonexistent@example.com',
            'password': 'Password123!'
        }, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_09_login_account_blocked(self):
        res = self.client.post('/api/auth/login/', {
            'email': 'blocked@example.com',
            'password': 'Password123!'
        }, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(res.json()['success'])

    # ==================== CURRENT USER TESTS ====================

    def test_10_current_user_unauthenticated(self):
        res = self.client.get('/api/auth/me/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_11_current_user_authenticated(self):
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        res = self.client.get('/api/auth/me/', **headers)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['email'], 'customer@example.com')
        self.assertNotIn('password', data['data'])

    # ==================== AUTHORIZATION & ROLE TESTS ====================

    def test_12_customer_access_customer_endpoint(self):
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        res = self.client.get('/api/test/customer-only/', **headers)
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_13_customer_blocked_from_admin_endpoint(self):
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        res = self.client.get('/api/test/admin-only/', **headers)
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_14_admin_access_admin_endpoint(self):
        headers = self.get_jwt_header('admin@example.com', 'AdminPassword123!')
        res = self.client.get('/api/test/admin-only/', **headers)
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_15_object_level_authorization_owner(self):
        # Cannot reassign PK on existing record via save() — use queryset update instead
        old_pk = self.customer_user.pk
        User.objects.filter(pk=old_pk).update(id=100)
        self.customer_user.pk = 100
        self.customer_user.id = 100

        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        res = self.client.get('/api/test/order-owner/50/', **headers)
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_16_object_level_authorization_non_owner_denied(self):
        # Customer user has id != 100
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        res = self.client.get('/api/test/order-owner/50/', **headers)
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(res.json()['success'])

    def test_17_object_level_authorization_admin_override(self):
        # Admin can access order 50 even if owner_id != admin_id
        headers = self.get_jwt_header('admin@example.com', 'AdminPassword123!')
        res = self.client.get('/api/test/order-owner/50/', **headers)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
