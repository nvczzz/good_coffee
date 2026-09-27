from django.test import TestCase, Client
from rest_framework import status
from app.models import User, RoleChoices, Category, Product, Cart, CartItem, ProductStatus


class CartAPITestCase(TestCase):
    def setUp(self):
        self.client = Client()

        self.customer = User.objects.create_user(
            email="cart_user@example.com",
            name="Cart User",
            password="Password123!",
            role=RoleChoices.CUSTOMER
        )

        self.customer_header = self._get_auth_header("cart_user@example.com", "Password123!")

        # Create category & products
        self.category = Category.objects.create(name="Cà Phê Test", status="ACTIVE")
        self.product1 = Product.objects.create(
            category=self.category,
            name="Cà Phê Đen",
            price=25000,
            status=ProductStatus.ACTIVE
        )
        self.product2 = Product.objects.create(
            category=self.category,
            name="Cà Phê Sữa",
            price=30000,
            status=ProductStatus.ACTIVE
        )
        self.inactive_product = Product.objects.create(
            category=self.category,
            name="Món Hết Hàng",
            price=40000,
            status=ProductStatus.INACTIVE
        )

    def _get_auth_header(self, email, password):
        res = self.client.post('/api/auth/login/', {'email': email, 'password': password}, content_type='application/json')
        token = res.json()['data']['tokens']['access']
        return {'HTTP_AUTHORIZATION': f'Bearer {token}'}

    def test_01_get_cart_unauthenticated(self):
        res = self.client.get('/api/cart/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_02_get_cart_authenticated_empty(self):
        res = self.client.get('/api/cart/', **self.customer_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['total_items'], 0)
        self.assertEqual(float(data['data']['subtotal']), 0.0)

    def test_03_add_item_to_cart(self):
        payload = {"product_id": self.product1.id, "quantity": 2}
        res = self.client.post('/api/cart/items/', payload, content_type='application/json', **self.customer_header)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['item']['quantity'], 2)
        self.assertEqual(float(data['data']['item']['subtotal']), 50000.0)

    def test_04_add_duplicate_item_increments_quantity(self):
        payload = {"product_id": self.product1.id, "quantity": 2}
        self.client.post('/api/cart/items/', payload, content_type='application/json', **self.customer_header)

        # Add 3 more of product1
        payload2 = {"product_id": self.product1.id, "quantity": 3}
        res2 = self.client.post('/api/cart/items/', payload2, content_type='application/json', **self.customer_header)
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        data = res2.json()
        self.assertEqual(data['data']['item']['quantity'], 5)
        self.assertEqual(float(data['data']['item']['subtotal']), 125000.0)

    def test_05_update_item_quantity(self):
        # Add item first
        add_res = self.client.post('/api/cart/items/', {"product_id": self.product2.id, "quantity": 1}, content_type='application/json', **self.customer_header)
        item_id = add_res.json()['data']['item']['id']

        # Update to 4
        res = self.client.patch(f'/api/cart/items/{item_id}/', {"quantity": 4}, content_type='application/json', **self.customer_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        cart_data = res.json()['data']['cart']
        self.assertEqual(cart_data['total_items'], 4)
        self.assertEqual(float(cart_data['subtotal']), 120000.0)

    def test_06_update_item_quantity_zero_removes_item(self):
        add_res = self.client.post('/api/cart/items/', {"product_id": self.product2.id, "quantity": 1}, content_type='application/json', **self.customer_header)
        item_id = add_res.json()['data']['item']['id']

        res = self.client.patch(f'/api/cart/items/{item_id}/', {"quantity": 0}, content_type='application/json', **self.customer_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        cart_data = res.json()['data']['cart']
        self.assertEqual(cart_data['total_items'], 0)

    def test_07_remove_cart_item(self):
        add_res = self.client.post('/api/cart/items/', {"product_id": self.product1.id, "quantity": 2}, content_type='application/json', **self.customer_header)
        item_id = add_res.json()['data']['item']['id']

        res = self.client.delete(f'/api/cart/items/{item_id}/', **self.customer_header)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        cart_data = res.json()['data']['cart']
        self.assertEqual(cart_data['total_items'], 0)

    def test_08_add_inactive_product_fails(self):
        payload = {"product_id": self.inactive_product.id, "quantity": 1}
        res = self.client.post('/api/cart/items/', payload, content_type='application/json', **self.customer_header)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
