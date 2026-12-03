from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from app.models import User, RoleChoices, Category, Product, ProductStatus, Order, OrderStatus, Payment, PaymentMethod, PaymentStatus
from app.controllers.payment_controller import generate_webhook_signature


class PaymentSystemTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Users
        self.user_a = User.objects.create_user(
            name="User A",
            email="usera@example.com",
            password="password123",
            role=RoleChoices.CUSTOMER
        )
        self.user_b = User.objects.create_user(
            name="User B",
            email="userb@example.com",
            password="password123",
            role=RoleChoices.CUSTOMER
        )

        # Category & Product
        self.category = Category.objects.create(name="Cà phê", slug="ca-phe")
        self.product = Product.objects.create(
            category=self.category,
            name="Cà phê đen",
            slug="ca-phe-den",
            price=Decimal("30000.00"),
            status=ProductStatus.ACTIVE
        )

        # Order for User A
        self.order_a = Order.objects.create(
            user=self.user_a,
            status=OrderStatus.PENDING,
            subtotal=Decimal("60000.00"),
            discount=Decimal("0.00"),
            shipping_fee=Decimal("0.00"),
            total_amount=Decimal("60000.00"),
            customer_name="User A",
            customer_phone="0901234567",
            customer_address="123 Street"
        )

    def test_create_payment_success(self):
        """Verify payment creation for order with server-calculated amount matching order.total_amount."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.post('/api/payments/', {
            'order_id': self.order_a.id,
            'method': PaymentMethod.BANK_TRANSFER
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['success'])
        data = response.data['data']
        self.assertEqual(data['order_id'], self.order_a.id)
        self.assertEqual(Decimal(str(data['amount'])), Decimal("60000.00"))
        self.assertEqual(data['method'], PaymentMethod.BANK_TRANSFER)
        self.assertEqual(data['status'], PaymentStatus.PENDING)

    def test_create_payment_wrong_user(self):
        """User B cannot create payment for User A's order."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.post('/api/payments/', {
            'order_id': self.order_a.id,
            'method': PaymentMethod.COD
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(response.data['success'])

    def test_get_payment_ownership(self):
        """User A can view their own payment; User B gets 404."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=self.order_a.total_amount,
            method=PaymentMethod.COD,
            status=PaymentStatus.PENDING
        )

        # User A view
        self.client.force_authenticate(user=self.user_a)
        res_a = self.client.get(f'/api/payments/{payment.id}/')
        self.assertEqual(res_a.status_code, status.HTTP_200_OK)
        self.assertTrue(res_a.data['success'])

        # User B view
        self.client.force_authenticate(user=self.user_b)
        res_b = self.client.get(f'/api/payments/{payment.id}/')
        self.assertEqual(res_b.status_code, status.HTTP_404_NOT_FOUND)

    def test_process_payment_pay_updates_order_status(self):
        """Processing action PAY updates payment to PAID and Order from PENDING to CONFIRMED."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=self.order_a.total_amount,
            method=PaymentMethod.BANK_TRANSFER,
            status=PaymentStatus.PENDING
        )

        self.client.force_authenticate(user=self.user_a)
        response = self.client.post(f'/api/payments/{payment.id}/process/', {
            'action': 'PAY',
            'transaction_reference': 'TXN-BANK-12345'
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['data']['status'], PaymentStatus.PAID)

        # Verify DB states
        payment.refresh_from_db()
        self.order_a.refresh_from_db()
        self.assertEqual(payment.status, PaymentStatus.PAID)
        self.assertEqual(payment.transaction_reference, 'TXN-BANK-12345')
        self.assertEqual(self.order_a.status, OrderStatus.CONFIRMED)

    def test_process_payment_idempotency(self):
        """Repeated PAY actions on an already PAID payment return 200 without duplicate state changes."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=self.order_a.total_amount,
            method=PaymentMethod.ONLINE,
            status=PaymentStatus.PENDING
        )

        self.client.force_authenticate(user=self.user_a)
        res1 = self.client.post(f'/api/payments/{payment.id}/process/', {'action': 'PAY'}, format='json')
        self.assertEqual(res1.status_code, status.HTTP_200_OK)

        res2 = self.client.post(f'/api/payments/{payment.id}/process/', {'action': 'PAY'}, format='json')
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertTrue(res2.data['success'])

    def test_process_payment_fail(self):
        """Processing action FAIL updates payment status to FAILED."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=self.order_a.total_amount,
            method=PaymentMethod.ONLINE,
            status=PaymentStatus.PENDING
        )

        self.client.force_authenticate(user=self.user_a)
        res = self.client.post(f'/api/payments/{payment.id}/process/', {'action': 'FAIL'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['data']['status'], PaymentStatus.FAILED)

    def test_webhook_valid_signature_and_amount(self):
        """Webhook with valid signature and correct amount updates Payment and Order status."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=Decimal("60000.00"),
            method=PaymentMethod.ONLINE,
            status=PaymentStatus.PENDING
        )

        txn_ref = "TXN-WEBHOOK-999"
        sig = generate_webhook_signature(payment.id, "60000.00", txn_ref)

        payload = {
            'payment_id': payment.id,
            'transaction_reference': txn_ref,
            'amount': '60000.00',
            'status': 'SUCCESS',
            'signature': sig
        }

        response = self.client.post('/api/payments/webhook/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])

        payment.refresh_from_db()
        self.order_a.refresh_from_db()
        self.assertEqual(payment.status, PaymentStatus.PAID)
        self.assertEqual(self.order_a.status, OrderStatus.CONFIRMED)

    def test_webhook_invalid_signature(self):
        """Webhook with invalid signature is rejected."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=Decimal("60000.00"),
            method=PaymentMethod.ONLINE,
            status=PaymentStatus.PENDING
        )

        payload = {
            'payment_id': payment.id,
            'transaction_reference': 'TXN-INVALID',
            'amount': '60000.00',
            'status': 'SUCCESS',
            'signature': 'fake_invalid_signature'
        }

        response = self.client.post('/api/payments/webhook/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error']['code'], 'INVALID_SIGNATURE')

    def test_webhook_amount_mismatch(self):
        """Webhook with mismatched amount marks payment as FAILED and rejects."""
        payment = Payment.objects.create(
            order=self.order_a,
            amount=Decimal("60000.00"),
            method=PaymentMethod.ONLINE,
            status=PaymentStatus.PENDING
        )

        txn_ref = "TXN-MISMATCH-1"
        # Generate signature for wrong amount 1000.00
        sig = generate_webhook_signature(payment.id, "1000.00", txn_ref)

        payload = {
            'payment_id': payment.id,
            'transaction_reference': txn_ref,
            'amount': '1000.00',
            'status': 'SUCCESS',
            'signature': sig
        }

        response = self.client.post('/api/payments/webhook/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error']['code'], 'AMOUNT_MISMATCH')

        payment.refresh_from_db()
        self.assertEqual(payment.status, PaymentStatus.FAILED)

    def test_bank_transfer_auto_cancels_after_20_minutes(self):
        """Unpaid BANK_TRANSFER payment older than 20 minutes auto-cancels payment and order."""
        from datetime import timedelta
        from django.utils import timezone

        payment = Payment.objects.create(
            order=self.order_a,
            amount=Decimal("60000.00"),
            method=PaymentMethod.BANK_TRANSFER,
            status=PaymentStatus.PENDING,
        )
        Payment.objects.filter(id=payment.id).update(
            created_at=timezone.now() - timedelta(minutes=21)
        )

        self.client.force_authenticate(user=self.user_a)
        res = self.client.get(f'/api/orders/{self.order_a.id}/payments/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['data'][0]['status'], PaymentStatus.CANCELLED)

        self.order_a.refresh_from_db()
        self.assertEqual(self.order_a.status, OrderStatus.CANCELLED)

        pay_res = self.client.post(
            f'/api/payments/{payment.id}/process/',
            {'action': 'PAY'},
            format='json',
        )
        self.assertEqual(pay_res.status_code, status.HTTP_400_BAD_REQUEST)
