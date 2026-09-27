# Testing Rules

# 1. General

Mọi feature quan trọng phải được test trước khi coi là hoàn thành.

Testing gồm:

```text
Frontend Testing
Backend Testing
Database Testing
Integration Testing
Security Testing
```

---

# 2. Frontend Testing

Phải kiểm tra:

* Page render.
* Navigation.
* Form.
* Button.
* Product.
* Cart.
* Checkout.
* Authentication UI.
* Loading.
* Error.
* Empty state.
* Responsive layout.

---

# 3. Backend Testing

Phải kiểm tra:

```text
Authentication
Authorization
Validation
Products
Categories
Cart
Orders
Payments
Users
```

Mỗi API quan trọng phải kiểm tra:

```text
Success
Invalid input
Unauthorized
Forbidden
Not found
Duplicate
Server error
```

---

# 4. Authentication Testing

Phải test:

```text
Register valid
Register invalid
Duplicate email
Login valid
Login invalid
Logout
Current user
```

Không được lưu plaintext password.

---

# 5. Authorization Testing

Phải test cả hai role:

```text
CUSTOMER
ADMIN
```

Ví dụ:

```text
CUSTOMER → customer endpoint
✓

CUSTOMER → admin endpoint
✗

ADMIN → admin endpoint
✓
```

---

# 6. Ownership Testing

Customer A không được truy cập order của Customer B.

Test:

```text
Customer A
 ↓
Order A
 ✓

Customer A
 ↓
Order B
 ✗
```

---

# 7. Database Testing

Kiểm tra:

```text
Primary key
Foreign key
Unique constraint
NOT NULL
Data type
Transaction
Rollback
```

---

# 8. Order Testing

Test:

```text
Empty cart
Invalid product
Invalid quantity
Product inactive
Price changed
Multiple items
Order creation
Order rollback
```

Đặc biệt:

```text
Frontend total != Database calculation
```

Backend phải tính lại giá.

---

# 9. Order Status Testing

Kiểm tra transition:

```text
PENDING
 ↓
CONFIRMED
 ↓
PREPARING
 ↓
READY
 ↓
COMPLETED
```

Và các transition CANCELLED theo business rules.

Không cho client tự thay đổi trạng thái tùy ý.

---

# 10. API Testing

Mỗi endpoint cần test:

```text
Request
Response
Status code
Validation
Authentication
Authorization
Error response
```

Response phải đúng API contract.

---

# 11. Security Testing

Phải kiểm tra:

```text
SQL Injection
Authentication bypass
Authorization bypass
IDOR / ownership violation
Sensitive data exposure
Invalid input
Password handling
Secret exposure
```

Không lưu hoặc log secret thật trong test.

---

# 12. Integration Testing

Phải test toàn bộ flow:

```text
React
 ↓
Python API
 ↓
MySQL
```

Ví dụ:

```text
Login
 ↓
Get products
 ↓
Add cart
 ↓
Checkout
 ↓
Create order
 ↓
View order
```

---

# 13. Regression Testing

Khi sửa một feature:

```text
Fix
 ↓
Run related tests
 ↓
Run integration tests
 ↓
Check existing features
```

Không coi feature hoàn thành chỉ vì lỗi hiện tại đã biến mất.

---

# 14. Manual Testing

Trước khi release phải kiểm tra tối thiểu:

```text
Register
Login
Logout
View products
Search
Add cart
Update cart
Checkout
Create order
View order
Admin login
Admin product management
Admin order management
```

---

# 15. Responsive Testing

Kiểm tra:

```text
Mobile
Tablet
Desktop
```

Đặc biệt:

```text
Home
Products
Product detail
Cart
Checkout
Admin
```

---

# 16. Test Data

Test data phải tách biệt với production data.

Không dùng dữ liệu production thật để test nếu không có cơ chế bảo vệ phù hợp.

---

# 17. Definition of Done

Feature chỉ được coi là hoàn thành khi:

* [ ] Functional test pass.
* [ ] API test pass.
* [ ] Database test pass.
* [ ] Authentication test pass nếu liên quan.
* [ ] Authorization test pass nếu liên quan.
* [ ] Ownership test pass nếu liên quan.
* [ ] Error handling pass.
* [ ] Responsive test pass.
* [ ] Integration test pass.
* [ ] No critical security issue.
* [ ] No console error nghiêm trọng.
* [ ] No backend unhandled error.
