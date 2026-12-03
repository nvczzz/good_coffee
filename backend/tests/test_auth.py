import re
from urllib.parse import parse_qs, urlparse
from unittest.mock import patch

from django.core import mail
from django.test import TestCase, Client, override_settings
from rest_framework import status
from app.models import User, RoleChoices, StatusChoices, LoginHistory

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

    # ==================== GOOGLE OAUTH TESTS ====================

    @override_settings(GOOGLE_CLIENT_ID='test-google-client-id')
    def test_18_google_config_endpoint(self):
        res = self.client.get('/api/auth/google/config/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['client_id'], 'test-google-client-id')
        self.assertTrue(data['data']['enabled'])

    def test_19_google_login_missing_token(self):
        res = self.client.post('/api/auth/google/', {}, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.json()['success'])
        self.assertEqual(res.json()['error']['code'], 'INVALID_INPUT')

    @override_settings(GOOGLE_CLIENT_ID='test-google-client-id')
    @patch('app.controllers.auth_controller._fetch_google_json')
    def test_20_google_login_creates_new_customer(self, mock_fetch):
        mock_fetch.side_effect = [
            {'aud': 'test-google-client-id', 'email_verified': True},
            {'email': 'newgoogleuser@gmail.com', 'email_verified': True, 'name': 'Google User'},
        ]
        res = self.client.post(
            '/api/auth/google/',
            {'access_token': 'valid-google-access-token'},
            content_type='application/json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['user']['email'], 'newgoogleuser@gmail.com')
        self.assertEqual(data['data']['user']['role'], 'CUSTOMER')
        self.assertIn('access', data['data']['tokens'])
        self.assertTrue(User.objects.filter(email='newgoogleuser@gmail.com').exists())

    @override_settings(GOOGLE_CLIENT_ID='test-google-client-id')
    @patch('app.controllers.auth_controller._fetch_google_json')
    def test_21_google_login_existing_user_and_blocked_user(self, mock_fetch):
        mock_fetch.side_effect = [
            {'aud': 'test-google-client-id', 'email_verified': True},
            {'email': 'customer@example.com', 'email_verified': True, 'name': 'Test Customer'},
        ]
        res = self.client.post(
            '/api/auth/google/',
            {'access_token': 'valid-google-access-token'},
            content_type='application/json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.json()['data']['user']['email'], 'customer@example.com')

        mock_fetch.side_effect = [
            {'aud': 'test-google-client-id', 'email_verified': True},
            {'email': 'blocked@example.com', 'email_verified': True, 'name': 'Blocked User'},
        ]
        blocked_res = self.client.post(
            '/api/auth/google/',
            {'access_token': 'valid-google-access-token'},
            content_type='application/json',
        )
        self.assertEqual(blocked_res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(blocked_res.json()['error']['code'], 'ACCOUNT_DISABLED')

    @override_settings(GOOGLE_CLIENT_ID='expected-client-id')
    @patch('app.controllers.auth_controller._fetch_google_json')
    def test_22_google_login_rejects_audience_mismatch(self, mock_fetch):
        mock_fetch.return_value = {'aud': 'wrong-client-id', 'email_verified': True}
        res = self.client.post(
            '/api/auth/google/',
            {'access_token': 'mismatch-token'},
            content_type='application/json',
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(res.json()['error']['code'], 'GOOGLE_AUTH_FAILED')

    # ==================== PROFILE, PASSWORD, VERIFICATION & HISTORY TESTS ====================

    def test_23_update_profile_persists_name_and_phone(self):
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        res = self.client.patch(
            '/api/auth/me/',
            {'name': 'Nguyen Van A', 'phone': '0912345678'},
            content_type='application/json',
            **headers,
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()['data']
        self.assertEqual(data['name'], 'Nguyen Van A')
        self.assertEqual(data['phone'], '0912345678')

        self.customer_user.refresh_from_db()
        self.assertEqual(self.customer_user.name, 'Nguyen Van A')
        self.assertEqual(self.customer_user.phone, '0912345678')

    def test_24_change_password_and_wrong_current_password(self):
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        bad_res = self.client.post(
            '/api/auth/change-password/',
            {'current_password': 'WrongPassword', 'new_password': 'NewPassword123!'},
            content_type='application/json',
            **headers,
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(bad_res.json()['error']['code'], 'INVALID_PASSWORD')

        ok_res = self.client.post(
            '/api/auth/change-password/',
            {'current_password': 'Password123!', 'new_password': 'NewPassword123!'},
            content_type='application/json',
            **headers,
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.customer_user.refresh_from_db()
        self.assertTrue(self.customer_user.check_password('NewPassword123!'))

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend', FRONTEND_URL='http://localhost:3000')
    def test_25_forgot_and_reset_password_flow(self):
        forgot_res = self.client.post(
            '/api/auth/forgot-password/',
            {'email': 'customer@example.com'},
            content_type='application/json',
        )
        self.assertEqual(forgot_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)
        match = re.search(r'https?://[^\s]+/reset-password\?[^\s]+', mail.outbox[0].body)
        self.assertIsNotNone(match)

        qs = parse_qs(urlparse(match.group(0)).query)
        reset_res = self.client.post(
            '/api/auth/reset-password/',
            {'uid': qs['uid'][0], 'token': qs['token'][0], 'new_password': 'ResetPassword999!'},
            content_type='application/json',
        )
        self.assertEqual(reset_res.status_code, status.HTTP_200_OK)
        self.customer_user.refresh_from_db()
        self.assertTrue(self.customer_user.check_password('ResetPassword999!'))

        # Token cannot be reused after password change
        reuse_res = self.client.post(
            '/api/auth/reset-password/',
            {'uid': qs['uid'][0], 'token': qs['token'][0], 'new_password': 'AnotherPassword123!'},
            content_type='application/json',
        )
        self.assertEqual(reuse_res.status_code, status.HTTP_400_BAD_REQUEST)

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend', FRONTEND_URL='http://localhost:3000')
    def test_26_email_verification_flow(self):
        headers = self.get_jwt_header('customer@example.com', 'Password123!')
        resend_res = self.client.post('/api/auth/resend-verification/', {}, content_type='application/json', **headers)
        self.assertEqual(resend_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)

        match = re.search(r'https?://[^\s]+/verify-email\?[^\s]+', mail.outbox[0].body)
        self.assertIsNotNone(match)
        qs = parse_qs(urlparse(match.group(0)).query)

        verify_res = self.client.post(
            '/api/auth/verify-email/',
            {'uid': qs['uid'][0], 'token': qs['token'][0]},
            content_type='application/json',
        )
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        self.assertTrue(verify_res.json()['data']['user']['is_email_verified'])

        reuse_res = self.client.post(
            '/api/auth/verify-email/',
            {'uid': qs['uid'][0], 'token': qs['token'][0]},
            content_type='application/json',
        )
        self.assertEqual(reuse_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_27_login_history_and_refresh_token(self):
        login_res = self.client.post(
            '/api/auth/login/',
            {'email': 'customer@example.com', 'password': 'Password123!', 'remember_me': False},
            content_type='application/json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        tokens = login_res.json()['data']['tokens']
        headers = {'HTTP_AUTHORIZATION': f"Bearer {tokens['access']}"}

        hist_res = self.client.get('/api/auth/login-history/', **headers)
        self.assertEqual(hist_res.status_code, status.HTTP_200_OK)
        entries = hist_res.json()['data']
        self.assertGreaterEqual(len(entries), 1)
        self.assertEqual(entries[0]['provider'], 'EMAIL')

        refresh_res = self.client.post(
            '/api/auth/refresh/',
            {'refresh': tokens['refresh']},
            content_type='application/json',
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_res.json()['data'])
