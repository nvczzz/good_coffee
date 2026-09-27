# System Architecture

# 1. Overview

Project sử dụng kiến trúc:

```text
React Frontend
      ↓
HTTP / REST API
      ↓
Django + Django REST Framework Backend
      ↓
Service Layer
      ↓
Repository / ORM
      ↓
MySQL
```

Frontend, Backend và Database phải được tách biệt.

---

# 2. Frontend

Technology:

```text
React
```

Frontend chịu trách nhiệm:

* UI.
* UX.
* Routing.
* Form.
* Client state.
* API communication.
* Loading state.
* Error state.
* Responsive layout.

Frontend không chịu trách nhiệm:

* Truy cập MySQL trực tiếp.
* Xác định giá cuối cùng của order.
* Xác định quyền ADMIN.
* Xác nhận payment thành công.
* Thực hiện business logic bảo mật quan trọng.

---

# 3. Backend

Technology:

```text
Django + Django REST Framework
```

Backend chịu trách nhiệm:

* REST API.
* Authentication.
* Authorization.
* Business logic.
* Validation.
* Database access.
* Order processing.
* Payment processing.
* Error handling.

Backend là lớp trung gian giữa React và MySQL.

---

# 4. Database

Technology:

```text
MySQL
```

Database chịu trách nhiệm:

* Persistent data.
* Data integrity.
* Relationships.
* Constraints.
* Transactions.
* Indexes.

Database không được truy cập trực tiếp từ browser.

---

# 5. Recommended Backend Architecture

```text
backend/
│
├── app/
│   ├── main.py
│   │
│   ├── api/
│   │   ├── auth.py
│   │   ├── products.py
│   │   ├── categories.py
│   │   ├── cart.py
│   │   ├── orders.py
│   │   └── admin.py
│   │
│   ├── models/
│   │
│   ├── schemas/
│   │
│   ├── services/
│   │
│   ├── repositories/
│   │
│   ├── auth/
│   │
│   ├── database/
│   │
│   └── core/
│
└── tests/
```

Có thể thay đổi framework Python sau khi thống nhất implementation.

---

# 6. Recommended Frontend Architecture

```text
frontend/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── services/
│   ├── store/
│   ├── utils/
│   ├── types/
│   ├── assets/
│   └── router/
│
└── tests/
```

Không để toàn bộ logic trong một component.

---

# 7. API Flow

Ví dụ lấy sản phẩm:

```text
React
 ↓
GET /api/products
 ↓
Python Route
 ↓
Product Service
 ↓
Product Repository
 ↓
MySQL
 ↓
Repository
 ↓
Service
 ↓
API Response
 ↓
React
```

---

# 8. Authentication Flow

```text
React
 ↓
POST /api/auth/login
 ↓
Python
 ↓
Validate credentials
 ↓
Check password hash
 ↓
Create authentication session/token
 ↓
Response
 ↓
React
```

Không gửi password tới bất kỳ nơi nào ngoài authentication endpoint cần thiết.

---

# 9. Authorization Flow

```text
Request
 ↓
Authentication
 ↓
Identify user
 ↓
Identify role
 ↓
Authorization
 ↓
Business Logic
 ↓
Database
```

Ví dụ:

```text
CUSTOMER
 ↓
GET own orders
 ✓

CUSTOMER
 ↓
GET admin users
 ✗
```

---

# 10. Order Flow

```text
Customer
 ↓
Cart
 ↓
Checkout
 ↓
POST /api/orders
 ↓
Backend validation
 ↓
Get products/prices from DB
 ↓
Calculate total
 ↓
Create order
 ↓
Create order_items
 ↓
Clear cart
 ↓
Commit transaction
 ↓
Response
```

Nếu transaction thất bại:

```text
ROLLBACK
```

---

# 11. Admin Flow

```text
Admin Login
 ↓
Authentication
 ↓
Authorization
 ↓
Admin API
 ↓
Service
 ↓
Database
```

Admin API phải kiểm tra role ở backend.

---

# 12. Error Flow

Backend phải trả HTTP status phù hợp.

Ví dụ:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
500 Internal Server Error
```

Frontend phải xử lý các response này.

---

# 13. Environment

Development:

```text
Frontend
Backend
MySQL
```

Production:

```text
Frontend Deployment
Backend Deployment
Production MySQL
```

Environment variables được sử dụng cho:

```text
Database credentials
API URL
Authentication secrets
Other secrets
```

Không commit secret thật vào Git.

---

# 14. Separation of Responsibility

Frontend:

```text
Presentation
Interaction
Client state
```

Backend:

```text
Business logic
Authentication
Authorization
Validation
API
```

Database:

```text
Persistence
Integrity
Relationships
Transactions
```

---

# 15. Architecture Rules

Không được:

```text
React → MySQL
```

Không để:

```text
Frontend quyết định quyền ADMIN
```

Không để:

```text
Frontend quyết định giá cuối cùng
```

Không để:

```text
Controller chứa toàn bộ business logic
```

Không để:

```text
Database credentials trong frontend
```

---

# 16. Scalability

Architecture phải cho phép bổ sung:

* Product options.
* Promotions.
* Coupons.
* Inventory.
* Multiple payment methods.
* Notifications.
* Reviews.
* Reporting.

Không triển khai các feature trên nếu chưa có requirement.

---

# 17. Architecture Changes

Nếu một feature yêu cầu thay đổi architecture:

```text
Requirement
 ↓
Impact Analysis
 ↓
Architecture Update
 ↓
Database/API Update
 ↓
Implementation
```

Không tự ý thay đổi kiến trúc lớn chỉ để giải quyết một lỗi nhỏ.
