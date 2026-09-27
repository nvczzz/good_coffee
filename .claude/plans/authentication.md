# Authentication Plan — Hệ thống xác thực

## 1. Project

Project:

**Đặt hàng tại quán cà phê**

Technology:

```text
Frontend
React

Backend
Django + Django REST Framework

Database
MySQL

Version Control
Git + GitHub
```

---

# 2. Objective

Xây dựng hệ thống authentication cho phép người dùng:

* Đăng ký.
* Đăng nhập.
* Đăng xuất.
* Duy trì trạng thái đăng nhập.
* Lấy thông tin user hiện tại.
* Truy cập protected API.
* Được xác định role.
* Sử dụng chức năng phù hợp với role.

Roles hiện tại:

```text
CUSTOMER
ADMIN
```

Authentication và authorization phải được xử lý phía backend.

---

# 3. Authentication vs Authorization

Authentication:

```text
"Bạn là ai?"
```

Authorization:

```text
"Bạn được phép làm gì?"
```

Architecture:

```text
React
   ↓
Authentication Request
   ↓
Python Backend
   ↓
Verify Identity
   ↓
Current User
   ↓
Role
   ↓
Authorization
   ↓
MySQL
```

---

# 4. User Types

## CUSTOMER

Tài khoản khách hàng thông thường.

Mặc định mọi tài khoản đăng ký mới là:

```text
CUSTOMER
```

## ADMIN

Tài khoản quản trị.

ADMIN không được tạo bằng cách cho người dùng tự gửi:

```json
{
  "role": "ADMIN"
}
```

trong request register.

---

# 5. Registration

## 5.1 User Flow

```text
User
 ↓
Register Page
 ↓
Nhập thông tin
 ↓
React validation
 ↓
POST /api/auth/register
 ↓
Python Backend
 ↓
Validate input
 ↓
Check email
 ↓
Hash password
 ↓
Create user
 ↓
Role = CUSTOMER
 ↓
Save MySQL
 ↓
Return safe response
```

---

# 6. Registration Input

Ví dụ:

```json
{
  "name": "Nguyen Van A",
  "email": "user@example.com",
  "password": "********"
}
```

Không nhận role từ client trong registration.

---

# 7. Registration Validation

Backend phải kiểm tra:

* Name không rỗng.
* Email hợp lệ.
* Email chưa tồn tại.
* Password đáp ứng policy.
* Dữ liệu không chứa input bất hợp lệ.
* Độ dài field hợp lý.

Frontend có thể validate để cải thiện UX.

Backend vẫn phải validate lại.

---

# 8. Password

Password phải được hash trước khi lưu MySQL.

Không được lưu:

```text
password
```

dạng plaintext.

Database chỉ lưu:

```text
password_hash
```

Không log:

```text
password
password_hash
```

Không trả password hoặc password hash về frontend.

---

# 9. Login

## 9.1 Flow

```text
User
 ↓
Login Page
 ↓
Email + Password
 ↓
React
 ↓
POST /api/auth/login
 ↓
Python
 ↓
Find user
 ↓
Verify password
 ↓
Authentication successful
 ↓
Create session/token
 ↓
Return authentication result
 ↓
React updates auth state
```

---

# 10. Login Validation

Backend phải xử lý:

```text
Email không tồn tại
Password sai
Tài khoản bị khóa
Tài khoản không hoạt động
Authentication không hợp lệ
```

Không nên trả lỗi quá chi tiết làm lộ thông tin tài khoản.

Ví dụ không nên tiết lộ không cần thiết:

```text
"Email này tồn tại nhưng password sai"
```

Có thể sử dụng thông báo chung:

```text
Email hoặc mật khẩu không chính xác.
```

---

# 11. Authentication Strategy

Trước khi implementation phải quyết định một trong:

```text
Session-based
```

hoặc:

```text
Token-based
```

Không được tự ý triển khai cả hai cùng lúc nếu project không yêu cầu.

---

# 12. Nếu dùng Session

Architecture:

```text
React
 ↓
Login
 ↓
Python
 ↓
Create Session
 ↓
Client giữ session identifier
 ↓
Request
 ↓
Python kiểm tra session
```

Session phải có:

* Expiration.
* Secure handling.
* Logout/invalidation.
* Server-side validation.

---

# 13. Nếu dùng Token

Architecture:

```text
React
 ↓
Login
 ↓
Python
 ↓
Issue token
 ↓
Authenticated request
 ↓
Python verifies token
```

Nếu sử dụng token cần xác định:

* Token type.
* Expiration.
* Refresh strategy nếu cần.
* Storage strategy.
* Revocation/logout strategy.
* Secret/key management.

Không hard-code secret vào React.

---

# 14. Logout

Flow:

```text
User
 ↓
Logout
 ↓
React
 ↓
Python
 ↓
Invalidate session/token theo strategy
 ↓
Clear authentication state
```

Sau logout:

```text
Protected API
        ↓
Unauthorized
```

---

# 15. Current User

Backend nên cung cấp cơ chế lấy user hiện tại.

Ví dụ:

```text
GET /api/auth/me
```

Response không chứa password hoặc password hash.

Ví dụ:

```json
{
  "id": 10,
  "name": "Nguyen Van A",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

Đây chỉ là response mẫu.

---

# 16. Authentication API

API dự kiến:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

API thực tế phải được thống nhất trong API contract.

---

# 17. Protected Request

Sau khi đăng nhập:

```text
React
 ↓
Request
 ↓
Python
 ↓
Authentication middleware/dependency
 ↓
Verify authentication
 ↓
Get current user
 ↓
Authorization
 ↓
Controller
 ↓
Service
 ↓
Repository
 ↓
MySQL
```

---

# 18. Authorization Integration

Authentication chỉ xác định:

```text
user_id
role
```

Sau đó authorization quyết định quyền.

Ví dụ:

```text
Authentication
        ↓
user_id = 15
role = CUSTOMER
        ↓
Authorization
        ↓
GET /api/admin/orders
        ↓
DENY
```

ADMIN:

```text
Authentication
        ↓
user_id = 1
role = ADMIN
        ↓
Authorization
        ↓
GET /api/admin/orders
        ↓
ALLOW
```

---

# 19. Database

Dự kiến bảng:

```text
users
```

Ví dụ:

```text
users
├── id
├── name
├── email
├── password_hash
├── role
├── status
├── created_at
└── updated_at
```

## Constraints

Có thể cần:

```text
PRIMARY KEY(id)
UNIQUE(email)
NOT NULL(required fields)
```

Schema cuối cùng phải được thiết kế trong database plan.

---

# 20. User Status

Có thể sử dụng:

```text
ACTIVE
INACTIVE
```

Nếu project cần khóa tài khoản:

```text
BLOCKED
```

Nhưng chỉ thêm status khi business requirement cần.

---

# 21. Default Role

Khi đăng ký:

```text
role = CUSTOMER
```

Không cho client gửi:

```json
{
  "role": "ADMIN"
}
```

để nâng quyền.

---

# 22. Admin Creation

ADMIN phải được tạo bằng cơ chế an toàn.

Các cách có thể xem xét:

```text
Initial admin setup
Admin-created account
Database seed
Controlled management command
```

Không hard-code:

```text
admin@example.com
admin123
```

trong source code production.

---

# 23. Frontend Authentication

React cần có:

```text
Auth state
Login page
Register page
Logout
Protected routes
Role-aware navigation
Loading state
Error state
```

Ví dụ:

```text
CUSTOMER
→ Customer pages

ADMIN
→ Admin dashboard
```

Nhưng protected route của React chỉ là UX.

Backend vẫn phải kiểm tra authentication và authorization.

---

# 24. React Auth State

Frontend nên có một nơi quản lý trạng thái authentication thống nhất.

Ví dụ:

```text
AuthProvider
AuthContext
useAuth()
```

Tên thực tế phụ thuộc architecture của project.

Không tạo nhiều auth state độc lập.

---

# 25. Protected Routes

Ví dụ:

```text
/customer/orders
/admin
/admin/products
/admin/orders
```

React có thể kiểm tra auth state để điều hướng.

Nhưng backend phải bảo vệ API tương ứng.

---

# 26. Error Handling

## Register

```text
400
Invalid input
```

```text
409
Email already exists
```

## Login

```text
401
Authentication failed
```

## Protected API

```text
401
Not authenticated
```

```text
403
Authenticated but not authorized
```

Status code thực tế phải thống nhất trong API contract.

---

# 27. Security Requirements

Bắt buộc:

* Password không lưu plaintext.
* Password phải được hash.
* Không commit secret.
* Không hard-code database password.
* Không hard-code authentication secret.
* Không trả password hash.
* Backend xác thực request.
* Backend kiểm tra authorization.
* Customer không tự nâng role.
* Admin API được bảo vệ.
* User không truy cập dữ liệu của user khác.
* CORS được cấu hình phù hợp.
* Input được validate.
* SQL được parameterized hoặc dùng ORM an toàn.

---

# 28. Rate Limiting

Các endpoint authentication có thể cần rate limiting:

```text
POST /api/auth/login
POST /api/auth/register
```

Mục đích:

* Giảm brute-force.
* Giảm abuse.
* Giảm request bất thường.

Cấu hình cụ thể phụ thuộc backend/deployment.

---

# 29. Logging

Được log:

```text
Login success/failure event
Logout
Security event
Authorization denied
```

Không được log:

```text
Password
Password hash
Authentication secret
Private token
Database password
```

---

# 30. CORS

React frontend và Python backend có thể chạy ở origin khác nhau trong development.

CORS phải được cấu hình:

```text
Development
→ allowed development origin

Production
→ allowed production origin
```

Không mặc định:

```text
Allow *
```

cho production nếu không có lý do rõ ràng.

---

# 31. Authentication Testing

## Registration

Test:

```text
Valid registration
Duplicate email
Invalid email
Empty name
Invalid password
Missing field
SQL injection payload
Unexpected input
```

## Login

Test:

```text
Correct email/password
Wrong password
Unknown email
Inactive account
Malformed request
Rate limit behavior
```

## Logout

Test:

```text
Logout
Request after logout
Expired authentication
Invalid authentication
```

---

# 32. Authorization Testing

CUSTOMER:

```text
[PASS] View products
[PASS] Add cart
[PASS] Create order
[PASS] View own orders

[DENY] View another user's order
[DENY] Create product
[DENY] Update product
[DENY] Delete product
[DENY] View all orders
[DENY] Admin API
```

ADMIN:

```text
[PASS] View products
[PASS] Create product
[PASS] Update product
[PASS] Manage categories
[PASS] View all orders
[PASS] Update order status
[PASS] Manage users according to permissions
```

---

# 33. Implementation Order

Authentication phải được triển khai theo thứ tự:

```text
1. MySQL users schema
        ↓
2. Password hashing
        ↓
3. Register API
        ↓
4. Login API
        ↓
5. Authentication middleware/dependency
        ↓
6. Current-user API
        ↓
7. Logout
        ↓
8. Authorization
        ↓
9. React Auth state
        ↓
10. React Login
        ↓
11. React Register
        ↓
12. Protected routes
        ↓
13. Admin routes
        ↓
14. Tests
        ↓
15. Security review
```

---

# 34. Không được code khi thiếu thông tin

Trước khi implementation AI phải kiểm tra:

```text
CLAUDE.md
↓
rules/authorization.md
↓
plans/authentication.md
↓
database schema
↓
API architecture
↓
existing code
```

Nếu Python framework chưa được xác định:

```text
Do not silently choose one.
```

Phải xác định framework trước khi implementation.

---

# 35. Definition of Done

Authentication được coi là hoàn thành khi:

* [ ] Register hoạt động.
* [ ] Login hoạt động.
* [ ] Logout hoạt động.
* [ ] Current user hoạt động.
* [ ] Password được hash.
* [ ] Không lưu plaintext password.
* [ ] CUSTOMER được tạo mặc định.
* [ ] ADMIN không thể tự đăng ký.
* [ ] Authentication được kiểm tra ở backend.
* [ ] Authorization được kiểm tra ở backend.
* [ ] Protected API hoạt động.
* [ ] Admin API được bảo vệ.
* [ ] User không xem được dữ liệu user khác.
* [ ] 401 được xử lý.
* [ ] 403 được xử lý.
* [ ] React có auth state.
* [ ] React có protected routes.
* [ ] Loading state hoạt động.
* [ ] Error state hoạt động.
* [ ] Authentication tests pass.
* [ ] Authorization tests pass.
* [ ] Security review hoàn thành.
* [ ] API documentation được cập nhật.
* [ ] Database documentation được cập nhật.
