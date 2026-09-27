from django.test import TestCase, Client
from rest_framework import status
from app.models import User, RoleChoices, Category, CategoryStatus, Product, ProductStatus


class CategoryProductTestCase(TestCase):
    def setUp(self):
        self.client = Client()

        # Create test users
        self.customer = User.objects.create_user(
            email="customer@example.com",
            name="Customer User",
            password="Password123!",
            role=RoleChoices.CUSTOMER
        )

        self.admin = User.objects.create_user(
            email="admin@example.com",
            name="Admin User",
            password="AdminPassword123!",
            role=RoleChoices.ADMIN
        )

        # Get tokens
        self.customer_header = self._get_auth_header("customer@example.com", "Password123!")
        self.admin_header = self._get_auth_header("admin@example.com", "AdminPassword123!")

    def _get_auth_header(self, email, password):
        res = self.client.post('/api/auth/login/', {'email': email, 'password': password}, content_type='application/json')
        token = res.json()['data']['tokens']['access']
        return {'HTTP_AUTHORIZATION': f'Bearer {token}'}

    # ==================== CATEGORY TESTS ====================

    def test_01_create_category_admin(self):
        payload = {
            "name": "Cà Phê Việt",
            "description": "Các món cà phê truyền thống Việt Nam",
            "status": "ACTIVE"
        }
        res = self.client.post('/api/admin/categories/', payload, content_type='application/json', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['name'], "Cà Phê Việt")
        self.assertEqual(data['data']['slug'], "ca-phe-viet")

    def test_02_create_category_permission_denied(self):
        payload = {"name": "Trà Trái Cây"}
        # Unauthenticated
        res1 = self.client.post('/api/admin/categories/', payload, content_type='application/json')
        self.assertEqual(res1.status_code, status.HTTP_401_UNAUTHORIZED)

        # Customer role
        res2 = self.client.post('/api/admin/categories/', payload, content_type='application/json', **self.customer_header)
        self.assertEqual(res2.status_code, status.HTTP_403_FORBIDDEN)

    def test_03_list_categories_public(self):
        Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        Category.objects.create(name="Trà", status=CategoryStatus.ACTIVE)
        Category.objects.create(name="Bánh Ngọt", status=CategoryStatus.INACTIVE)

        res = self.client.get('/api/categories/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        # Only ACTIVE categories by default
        self.assertEqual(len(data['data']), 2)

    def test_04_update_category_admin(self):
        cat = Category.objects.create(name="Sinh Tố", status=CategoryStatus.ACTIVE)
        payload = {"name": "Sinh Tố & Nước Ép", "description": "Nước ép tươi ngon"}

        res = self.client.patch(f'/api/admin/categories/{cat.id}/', payload, content_type='application/json', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['name'], "Sinh Tố & Nước Ép")
        self.assertEqual(data['data']['slug'], "sinh-to-nuoc-ep")

    def test_05_delete_category(self):
        cat = Category.objects.create(name="Món Phụ", status=CategoryStatus.ACTIVE)
        res = self.client.delete(f'/api/admin/categories/{cat.id}/', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertFalse(Category.objects.filter(id=cat.id).exists())

    # ==================== PRODUCT TESTS ====================

    def test_06_create_product_admin(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        payload = {
            "category_id": cat.id,
            "name": "Bạc Xỉu",
            "description": "Cà phê sữa nhiều sữa ít cà phê",
            "price": "35000.00",
            "image_url": "https://example.com/bacxiu.jpg",
            "status": "ACTIVE"
        }
        res = self.client.post('/api/admin/products/', payload, content_type='application/json', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['name'], "Bạc Xỉu")
        self.assertEqual(data['data']['slug'], "bac-xiu")
        self.assertEqual(float(data['data']['price']), 35000.0)

    def test_07_list_products_with_filters(self):
        cat1 = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        cat2 = Category.objects.create(name="Trà", status=CategoryStatus.ACTIVE)

        Product.objects.create(category=cat1, name="Cà Phê Đen", price=25000, status=ProductStatus.ACTIVE)
        Product.objects.create(category=cat1, name="Cà Phê Sữa", price=29000, status=ProductStatus.ACTIVE)
        Product.objects.create(category=cat2, name="Trà Đào Cam Sả", price=45000, status=ProductStatus.ACTIVE)

        # List all active products
        res1 = self.client.get('/api/products/')
        self.assertEqual(res1.status_code, status.HTTP_200_OK)
        self.assertEqual(res1.json()['data']['total'], 3)

        # Filter by category_id
        res2 = self.client.get(f'/api/products/?category_id={cat1.id}')
        self.assertEqual(res2.json()['data']['total'], 2)

        # Search filter
        res3 = self.client.get('/api/products/?search=đào')
        self.assertEqual(res3.json()['data']['total'], 1)
        self.assertEqual(res3.json()['data']['items'][0]['name'], "Trà Đào Cam Sả")

    def test_08_get_product_detail(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        prod = Product.objects.create(category=cat, name="Espresso", price=30000, status=ProductStatus.ACTIVE)

        res = self.client.get(f'/api/products/{prod.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['name'], "Espresso")

    def test_09_update_product_admin(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        prod = Product.objects.create(category=cat, name="Americano", price=30000, status=ProductStatus.ACTIVE)

        payload = {"price": "35000.00", "description": "Đậm đà hơn"}
        res = self.client.patch(f'/api/admin/products/{prod.id}/', payload, content_type='application/json', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(float(res.json()['data']['price']), 35000.0)

    def test_10_deactivate_product_admin(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        prod = Product.objects.create(category=cat, name="Cappuccino", price=40000, status=ProductStatus.ACTIVE)

        res = self.client.delete(f'/api/admin/products/{prod.id}/', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        prod.refresh_from_db()
        self.assertEqual(prod.status, ProductStatus.INACTIVE)
