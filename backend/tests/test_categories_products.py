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

    def test_11_list_products_multi_filters_and_sorting(self):
        cat1 = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        cat2 = Category.objects.create(name="Trà", status=CategoryStatus.ACTIVE)

        Product.objects.create(
            category=cat1,
            name="Bạc Xỉu",
            price=35000,
            original_price=42000,
            is_bestseller=True,
            is_new=False,
            status=ProductStatus.ACTIVE,
        )
        Product.objects.create(
            category=cat1,
            name="Americano",
            price=29000,
            is_bestseller=False,
            is_new=True,
            status=ProductStatus.ACTIVE,
        )
        Product.objects.create(
            category=cat2,
            name="Trà Đào",
            price=49000,
            original_price=55000,
            is_bestseller=True,
            is_new=True,
            status=ProductStatus.ACTIVE,
        )

        # Price range filter
        res_price = self.client.get('/api/products/?min_price=30000&max_price=40000')
        self.assertEqual(res_price.status_code, status.HTTP_200_OK)
        self.assertEqual(res_price.json()['data']['total'], 1)
        self.assertEqual(res_price.json()['data']['items'][0]['name'], "Bạc Xỉu")

        # Combined filters: bestseller + new + on_sale
        res_combo = self.client.get('/api/products/?is_bestseller=true&is_new=true&on_sale=true')
        self.assertEqual(res_combo.status_code, status.HTTP_200_OK)
        self.assertEqual(res_combo.json()['data']['total'], 1)
        self.assertEqual(res_combo.json()['data']['items'][0]['name'], "Trà Đào")

        # Sorting: name_asc and name_desc
        res_az = self.client.get('/api/products/?sort=name_asc')
        names_az = [p['name'] for p in res_az.json()['data']['items']]
        self.assertEqual(names_az, ["Americano", "Bạc Xỉu", "Trà Đào"])

        res_za = self.client.get('/api/products/?sort=name_desc')
        names_za = [p['name'] for p in res_za.json()['data']['items']]
        self.assertEqual(names_za, ["Trà Đào", "Bạc Xỉu", "Americano"])

        # Sorting: price_asc and price_desc
        res_p_asc = self.client.get('/api/products/?sort=price_asc')
        prices_asc = [float(p['price']) for p in res_p_asc.json()['data']['items']]
        self.assertEqual(prices_asc, [29000.0, 35000.0, 49000.0])

        res_p_desc = self.client.get('/api/products/?sort=price_desc')
        prices_desc = [float(p['price']) for p in res_p_desc.json()['data']['items']]
        self.assertEqual(prices_desc, [49000.0, 35000.0, 29000.0])

    def test_12_product_original_price_validation(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        bad_payload = {
            "category_id": cat.id,
            "name": "Cold Brew",
            "price": "45000.00",
            "original_price": "40000.00",
        }
        res = self.client.post('/api/admin/products/', bad_payload, content_type='application/json', **self.admin_header)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    # ==================== PRODUCT REVIEW TESTS ====================

    def test_13_create_and_list_product_reviews_realtime_summary(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        prod = Product.objects.create(category=cat, name="Cà Phê Muối", price=45000, status=ProductStatus.ACTIVE)

        # Guest review submission
        res1 = self.client.post(
            f'/api/products/{prod.id}/reviews/',
            {
                "reviewer_name": "Minh Anh",
                "reviewer_phone": "0912345678",
                "reviewer_email": "minhanh@example.com",
                "rating": 5,
                "comment": "Vị béo mịn rất vừa miệng!",
            },
            content_type='application/json',
        )
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res1.json()['data']['summary']['total_reviews'], 1)
        self.assertEqual(res1.json()['data']['summary']['average_rating'], 5.0)

        # Second review
        res2 = self.client.post(
            f'/api/products/{prod.id}/reviews/',
            {
                "reviewer_name": "Quốc Bảo",
                "rating": 3,
                "comment": "Khá ổn nhưng hơi ngọt một chút.",
            },
            content_type='application/json',
        )
        self.assertEqual(res2.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res2.json()['data']['summary']['total_reviews'], 2)
        self.assertEqual(res2.json()['data']['summary']['average_rating'], 4.0)

        # Filter by star & sort
        list_res = self.client.get(f'/api/products/{prod.id}/reviews/?rating=5&sort=newest')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        items = list_res.json()['data']['items']
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]['reviewer_name'], "Minh Anh")
        # Ensure phone/email are not exposed publicly
        self.assertNotIn('reviewer_phone', items[0])
        self.assertNotIn('reviewer_email', items[0])

    def test_14_create_review_reply_and_nested_response(self):
        cat = Category.objects.create(name="Cà Phê", status=CategoryStatus.ACTIVE)
        prod = Product.objects.create(category=cat, name="Bạc Xỉu", price=35000, status=ProductStatus.ACTIVE)
        review_res = self.client.post(
            f'/api/products/{prod.id}/reviews/',
            {"reviewer_name": "Thu Hường", "rating": 5, "comment": "Ngon lắm!"},
            content_type='application/json',
        )
        review_id = review_res.json()['data']['review']['id']

        # Admin reply marks is_staff_reply=True
        reply_res = self.client.post(
            f'/api/products/{prod.id}/reviews/{review_id}/replies/',
            {"author_name": "Good Coffee Barista", "comment": "Cảm ơn bạn Thu Hường đã ủng hộ quán ạ!"},
            content_type='application/json',
            **self.admin_header,
        )
        self.assertEqual(reply_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(reply_res.json()['data']['is_staff_reply'])

        # Nested in GET /reviews
        list_res = self.client.get(f'/api/products/{prod.id}/reviews/?sort=newest')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        replies = list_res.json()['data']['items'][0]['replies']
        self.assertEqual(len(replies), 1)
        self.assertEqual(replies[0]['author_name'], "Good Coffee Barista")
        self.assertTrue(replies[0]['is_staff_reply'])
