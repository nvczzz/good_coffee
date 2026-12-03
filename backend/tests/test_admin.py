from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status

from app.models import User, RoleChoices, Category, Product, ProductStatus, Order, OrderItem, OrderStatus


class AdminDashboardAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Admin User
        self.admin = User.objects.create_user(
            email="admin@example.com",
            name="System Admin",
            password="AdminPassword123!",
            role=RoleChoices.ADMIN
        )

        # Customer User
        self.customer = User.objects.create_user(
            email="customer@example.com",
            name="Normal Customer",
            password="CustomerPassword123!",
            role=RoleChoices.CUSTOMER
        )

        # Sample data
        self.category = Category.objects.create(name="Cà Phê Admin", slug="ca-phe-admin")
        self.product = Product.objects.create(
            category=self.category,
            name="Espresso Double",
            price=Decimal("40000.00"),
            status=ProductStatus.ACTIVE
        )

        self.order = Order.objects.create(
            user=self.customer,
            status=OrderStatus.PENDING,
            subtotal=Decimal("80000.00"),
            discount=Decimal("0.00"),
            shipping_fee=Decimal("0.00"),
            total_amount=Decimal("80000.00"),
            customer_name="Normal Customer",
            customer_phone="0912345678",
            customer_address="123 Admin Test St"
        )
        self.order_item = OrderItem.objects.create(
            order=self.order,
            product=self.product,
            product_name=self.product.name,
            unit_price=Decimal("40000.00"),
            quantity=2,
            subtotal=Decimal("80000.00")
        )

    def test_admin_stats_success(self):
        """Admin can access stats endpoint and get accurate aggregate metrics."""
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/admin/stats/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        data = res.data['data']
        self.assertEqual(data['total_products'], 1)
        self.assertEqual(data['total_categories'], 1)
        self.assertEqual(data['total_orders'], 1)
        self.assertEqual(data['pending_orders'], 1)

    def test_admin_stats_customer_denied(self):
        """Customer accessing admin stats gets 403 Forbidden."""
        self.client.force_authenticate(user=self.customer)
        res = self.client.get('/api/admin/stats/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_list_orders_success(self):
        """Admin lists all orders across system."""
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/admin/orders/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        items = res.data['data']['items']
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]['id'], self.order.id)

    def test_admin_list_orders_customer_denied(self):
        """Customer attempting to list admin orders gets 403 Forbidden."""
        self.client.force_authenticate(user=self.customer)
        res = self.client.get('/api/admin/orders/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_update_order_status_success(self):
        """Admin updates order status PENDING -> CONFIRMED."""
        self.client.force_authenticate(user=self.admin)
        res = self.client.patch(f'/api/admin/orders/{self.order.id}/status/', {
            'status': OrderStatus.CONFIRMED
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, OrderStatus.CONFIRMED)

    def test_admin_update_order_status_invalid_transition(self):
        """Admin attempting illegal state transition (COMPLETED -> PREPARING) gets 400 Bad Request."""
        self.order.status = OrderStatus.COMPLETED
        self.order.save()

        self.client.force_authenticate(user=self.admin)
        res = self.client.patch(f'/api/admin/orders/{self.order.id}/status/', {
            'status': OrderStatus.PREPARING
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(res.data['error']['code'], 'INVALID_STATUS_TRANSITION')

    def test_admin_create_category_and_product(self):
        """Admin can create new categories and products."""
        self.client.force_authenticate(user=self.admin)

        # Create Category
        res_cat = self.client.post('/api/admin/categories/', {
            'name': 'Trà Trái Cây',
            'description': 'Các loại trà'
        }, format='json')
        self.assertEqual(res_cat.status_code, status.HTTP_201_CREATED)
        cat_id = res_cat.data['data']['id']

        # Create Product
        res_prod = self.client.post('/api/admin/products/', {
            'category_id': cat_id,
            'name': 'Trà Đào Cam Sả',
            'price': '45000.00',
            'description': 'Thơm ngon'
        }, format='json')
        self.assertEqual(res_prod.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res_prod.data['data']['name'], 'Trà Đào Cam Sả')

    def test_admin_price_change_preserves_historical_snapshots(self):
        """Updating product price in Admin does NOT alter existing OrderItem snapshot prices."""
        self.client.force_authenticate(user=self.admin)

        # Update product price from 40000 to 55000
        res = self.client.patch(f'/api/admin/products/{self.product.id}/', {
            'price': '55000.00'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        # Verify historical order item price snapshot is still 40000.00
        self.order_item.refresh_from_db()
        self.assertEqual(self.order_item.unit_price, Decimal("40000.00"))
        self.assertEqual(self.order_item.subtotal, Decimal("80000.00"))
