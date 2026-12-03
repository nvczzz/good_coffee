from django.test import TestCase, Client
from rest_framework import status
from app.models import User, RoleChoices, Category, Product, ProductStatus, Order, OrderItem, OrderStatus, Cart, CartItem


class OrderAPITestCase(TestCase):
    def setUp(self):
        self.client = Client()

        # Customer A
        self.user_a = User.objects.create_user(
            email="user_a@example.com",
            name="User A",
            password="Password123!",
            role=RoleChoices.CUSTOMER
        )

        # Customer B
        self.user_b = User.objects.create_user(
            email="user_b@example.com",
            name="User B",
            password="Password123!",
            role=RoleChoices.CUSTOMER
        )

        self.header_a = self._get_auth_header("user_a@example.com", "Password123!")
        self.header_b = self._get_auth_header("user_b@example.com", "Password123!")

        # Category & Products
        self.category = Category.objects.create(name="Cà Phê Order Test", status="ACTIVE")
        self.product1 = Product.objects.create(
            category=self.category,
            name="Cà Phê Muối",
            price=45000,
            status=ProductStatus.ACTIVE
        )
        self.product2 = Product.objects.create(
            category=self.category,
            name="Cold Brew Cam Sả",
            price=50000,
            status=ProductStatus.ACTIVE
        )
        self.inactive_product = Product.objects.create(
            category=self.category,
            name="Sinh Tố Bơ Hết Hàng",
            price=55000,
            status=ProductStatus.INACTIVE
        )

    def _get_auth_header(self, email, password):
        res = self.client.post('/api/auth/login/', {'email': email, 'password': password}, content_type='application/json')
        token = res.json()['data']['tokens']['access']
        return {'HTTP_AUTHORIZATION': f'Bearer {token}'}

    def test_01_create_order_success(self):
        # Add item to Cart first
        cart = Cart.objects.create(user=self.user_a)
        CartItem.objects.create(cart=cart, product=self.product1, quantity=2)

        payload = {
            "customer_name": "Nguyen Van A",
            "customer_phone": "0912345678",
            "customer_address": "123 Le Loi, Quan 1",
            "note": "Ít đá"
        }

        res = self.client.post('/api/orders/', payload, content_type='application/json', **self.header_a)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['customer_name'], "Nguyen Van A")
        self.assertEqual(float(data['data']['total_amount']), 90000.0) # 45000 * 2
        self.assertEqual(data['data']['status'], "PENDING")
        self.assertEqual(len(data['data']['items']), 1)
        self.assertEqual(data['data']['items'][0]['product_name'], "Cà Phê Muối")

        # Cart should be cleared after successful order creation
        cart.refresh_from_db()
        self.assertEqual(cart.items.count(), 0)

    def test_02_create_order_ignores_client_fake_price(self):
        # Payload sends items with a fake price = 1000, backend MUST use DB price = 45000
        payload = {
            "customer_name": "Nguyen Van A",
            "customer_phone": "0912345678",
            "customer_address": "123 Le Loi, Quan 1",
            "items": [
                {"product_id": self.product1.id, "quantity": 2, "price": 1000}
            ]
        }

        res = self.client.post('/api/orders/', payload, content_type='application/json', **self.header_a)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertTrue(data['success'])
        # Total should be 45000 * 2 = 90000, NOT 2000!
        self.assertEqual(float(data['data']['total_amount']), 90000.0)
        self.assertEqual(float(data['data']['items'][0]['unit_price']), 45000.0)

    def test_03_create_order_unauthenticated_fails(self):
        payload = {
            "customer_name": "Guest",
            "customer_phone": "0912345678",
            "customer_address": "Street 1",
            "items": [{"product_id": self.product1.id, "quantity": 1}]
        }
        res = self.client.post('/api/orders/', payload, content_type='application/json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_04_create_order_inactive_product_fails(self):
        payload = {
            "customer_name": "User A",
            "customer_phone": "0912345678",
            "customer_address": "Street 1",
            "items": [{"product_id": self.inactive_product.id, "quantity": 1}]
        }
        res = self.client.post('/api/orders/', payload, content_type='application/json', **self.header_a)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_05_list_my_orders_and_ownership(self):
        # Create order for User A
        order_a = Order.objects.create(
            user=self.user_a,
            status=OrderStatus.PENDING,
            subtotal=45000,
            total_amount=45000,
            customer_name="User A",
            customer_phone="0912345678",
            customer_address="Address A"
        )

        # Create order for User B
        order_b = Order.objects.create(
            user=self.user_b,
            status=OrderStatus.PENDING,
            subtotal=50000,
            total_amount=50000,
            customer_name="User B",
            customer_phone="0987654321",
            customer_address="Address B"
        )

        # User A lists orders -> sees only order_a
        res_a = self.client.get('/api/orders/', **self.header_a)
        self.assertEqual(res_a.status_code, status.HTTP_200_OK)
        orders_a_ids = [o['id'] for o in res_a.json()['data']]
        self.assertIn(order_a.id, orders_a_ids)
        self.assertNotIn(order_b.id, orders_a_ids)

        # User B tries to view Order A detail -> 404 Not Found (ownership enforced)
        res_b_view_a = self.client.get(f'/api/orders/{order_a.id}/', **self.header_b)
        self.assertEqual(res_b_view_a.status_code, status.HTTP_404_NOT_FOUND)

    def test_06_empty_cart_order_fails(self):
        payload = {
            "customer_name": "User A",
            "customer_phone": "0912345678",
            "customer_address": "Address A"
        }
        res = self.client.post('/api/orders/', payload, content_type='application/json', **self.header_a)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.json()['success'])

    def test_07_cancel_pending_order_success(self):
        order = Order.objects.create(
            user=self.user_a,
            status=OrderStatus.PENDING,
            subtotal=45000,
            total_amount=45000,
            customer_name="User A",
            customer_phone="0912345678",
            customer_address="Address A"
        )

        res = self.client.post(f'/api/orders/{order.id}/cancel/', **self.header_a)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.json()['success'])
        order.refresh_from_db()
        self.assertEqual(order.status, OrderStatus.CANCELLED)

    def test_08_cancel_completed_order_fails(self):
        order = Order.objects.create(
            user=self.user_a,
            status=OrderStatus.COMPLETED,
            subtotal=45000,
            total_amount=45000,
            customer_name="User A",
            customer_phone="0912345678",
            customer_address="Address A"
        )

        res = self.client.post(f'/api/orders/{order.id}/cancel/', **self.header_a)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.json()['success'])
        order.refresh_from_db()
        self.assertEqual(order.status, OrderStatus.COMPLETED)
