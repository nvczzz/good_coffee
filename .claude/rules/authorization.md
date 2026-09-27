# Authorization Rules — Phân quyền hệ thống

## 1. Mục đích

File này quy định toàn bộ nguyên tắc phân quyền cho hệ thống:

**Đặt hàng tại quán cà phê**

Technology Stack:

* Frontend: React
* Backend: Django + Django REST Framework
* Database: MySQL

Hệ thống hiện tại có 2 role chính:

```text
CUSTOMER
ADMIN
```

Authorization phải được thực hiện ở **Python Backend**.

React chỉ chịu trách nhiệm hiển thị giao diện phù hợp với quyền của người dùng.

Ẩn button hoặc ẩn menu trên React **không được xem là biện pháp bảo mật**.

---

# 2. Authentication và Authorization

Hai khái niệm phải được phân biệt rõ.

## Authentication

Trả lời câu hỏi:

```text
"Bạn là ai?"
```

Ví dụ:

```text
User đăng nhập
        ↓
Python xác thực tài khoản
        ↓
Xác định user_id
```

## Authorization

Trả lời câu hỏi:

```text
"Bạn được phép làm gì?"
```

Ví dụ:

```text
user_id = 25
role = CUSTOMER

→ Được đặt hàng
→ Không được quản lý sản phẩm
```

---

# 3. Roles

Hệ thống hiện tại có:

```text
CUSTOMER
ADMIN
```

Không tự ý thêm role mới nếu chưa có yêu cầu.

Các role tương lai như:

```text
STAFF
MANAGER
SUPER_ADMIN
```

chỉ được thêm khi có yêu cầu và phải cập nhật lại toàn bộ authorization rules.

---

# 4. CUSTOMER

## 4.1 Quyền xem

CUSTOMER được phép:

* Xem trang chủ.
* Xem danh sách cà phê.
* Xem danh mục cà phê.
* Xem chi tiết sản phẩm.
* Tìm kiếm sản phẩm.
* Lọc sản phẩm.
* Xem giá.
* Xem trạng thái sản phẩm.

## 4.2 Quyền mua hàng

CUSTOMER được phép:

* Thêm sản phẩm vào giỏ hàng.
* Thay đổi số lượng.
* Xóa sản phẩm khỏi giỏ hàng.
* Chọn size.
* Chọn option được phép.
* Nhập thông tin nhận hàng.
* Tạo đơn hàng.
* Xem kết quả đặt hàng.

## 4.3 Quyền đối với đơn hàng

CUSTOMER chỉ được phép:

* Xem đơn hàng của chính mình.
* Xem chi tiết đơn hàng của chính mình.
* Xem trạng thái đơn hàng của chính mình.
* Xem lịch sử đơn hàng của chính mình.

CUSTOMER không được:

* Xem đơn hàng của CUSTOMER khác.
* Sửa đơn hàng của CUSTOMER khác.
* Hủy đơn hàng của người khác.
* Thay đổi trạng thái đơn hàng.
* Tự xác nhận đơn hàng.
* Tự hoàn thành đơn hàng.

---

# 5. CUSTOMER không được quản trị

CUSTOMER không được phép:

* Thêm sản phẩm.
* Sửa sản phẩm.
* Xóa sản phẩm.
* Quản lý danh mục.
* Thay đổi giá sản phẩm.
* Quản lý toàn bộ đơn hàng.
* Thay đổi trạng thái đơn hàng.
* Xem toàn bộ khách hàng.
* Xóa tài khoản người khác.
* Thay đổi role của người khác.
* Truy cập API quản trị.

---

# 6. ADMIN

ADMIN có quyền quản lý hệ thống trong phạm vi được định nghĩa.

## 6.1 Quản lý sản phẩm

ADMIN được phép:

* Xem sản phẩm.
* Thêm sản phẩm.
* Sửa sản phẩm.
* Cập nhật giá.
* Cập nhật trạng thái bán/ngừng bán.
* Cập nhật hình ảnh.
* Cập nhật mô tả.
* Cập nhật category.
* Xóa/ngừng sử dụng sản phẩm theo business rule.

## 6.2 Quản lý danh mục

ADMIN được phép:

* Xem danh mục.
* Thêm danh mục.
* Sửa danh mục.
* Xóa danh mục nếu không vi phạm ràng buộc dữ liệu.

## 6.3 Quản lý đơn hàng

ADMIN được phép:

* Xem tất cả đơn hàng.
* Xem chi tiết đơn hàng.
* Xác nhận đơn hàng.
* Cập nhật trạng thái đơn hàng.
* Xử lý đơn hàng theo business rule.
* Xem thông tin cần thiết để xử lý đơn.

Ví dụ trạng thái:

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

Có thể có:

```text
CANCELLED
```

nhưng trạng thái thực tế phải tuân theo business rules của project.

---

# 7. ADMIN quản lý USER

ADMIN có thể được phép:

* Xem danh sách user.
* Xem thông tin user cần thiết.
* Vô hiệu hóa user nếu business rule cho phép.
* Khôi phục user nếu business rule cho phép.
* Quản lý role nếu chức năng này được triển khai.

Không được hiển thị hoặc thao tác với:

* Password plaintext.
* Password hash nếu không cần thiết.
* Authentication secret.
* Token bí mật.

---

# 8. Role Matrix

| Chức năng               | CUSTOMER | ADMIN |
| ----------------------- | -------: | ----: |
| Xem sản phẩm            |      YES |   YES |
| Xem category            |      YES |   YES |
| Tìm kiếm sản phẩm       |      YES |   YES |
| Thêm giỏ hàng           |      YES |   YES |
| Tạo đơn hàng            |      YES |   YES |
| Xem đơn của mình        |      YES |   YES |
| Xem tất cả đơn          |       NO |   YES |
| Thay đổi trạng thái đơn |       NO |   YES |
| Thêm sản phẩm           |       NO |   YES |
| Sửa sản phẩm            |       NO |   YES |
| Xóa/ngừng bán sản phẩm  |       NO |   YES |
| Quản lý category        |       NO |   YES |
| Xem danh sách user      |       NO |   YES |
| Quản lý user            |       NO |   YES |
| Thay đổi role           |       NO |  YES* |

`*` Chỉ khi chức năng được triển khai và được bảo vệ thích hợp.

---

# 9. Backend là lớp bảo mật cuối cùng

Mọi protected API phải được kiểm tra ở Python Backend.

Luồng:

```text
React
   ↓
HTTP Request
   ↓
Python Backend
   ↓
Authentication
   ↓
Lấy current user
   ↓
Authorization
   ↓
Kiểm tra role
   ↓
Kiểm tra resource ownership nếu cần
   ↓
Business logic
   ↓
MySQL
```

Không được:

```text
React
 ↓
Kiểm tra role
 ↓
Cho phép
```

và coi đó là bảo mật.

---

# 10. Không tin role từ Frontend

Không được sử dụng dữ liệu do client tự gửi để quyết định quyền.

Ví dụ không được coi:

```json
{
  "role": "ADMIN"
}
```

từ browser là bằng chứng người dùng là ADMIN.

Role phải được xác định từ cơ chế authentication phía server và nguồn dữ liệu đáng tin cậy.

---

# 11. Resource Ownership

CUSTOMER chỉ được truy cập resource mà họ có quyền.

Ví dụ:

```text
Customer A
user_id = 10
```

Có:

```text
Order 100
user_id = 10
```

thì:

```text
Customer A
→ GET /api/orders/100
→ ALLOW
```

Nếu:

```text
Order 200
user_id = 20
```

thì:

```text
Customer A
→ GET /api/orders/200
→ DENY
```

Không được chỉ kiểm tra:

```text
order_id
```

mà phải kiểm tra cả ownership khi resource thuộc user.

---

# 12. Admin API

Các API quản trị phải được bảo vệ.

Ví dụ:

```text
POST   /api/admin/products
PUT    /api/admin/products/:id
DELETE /api/admin/products/:id

GET    /api/admin/orders
GET    /api/admin/orders/:id

PATCH  /api/admin/orders/:id/status

GET    /api/admin/users
PATCH  /api/admin/users/:id
```

Đây là ví dụ kiến trúc.

API thực tế phải tuân theo API contract của project.

---

# 13. HTTP Status Code

## 401 Unauthorized

Sử dụng khi:

* Chưa đăng nhập.
* Authentication không hợp lệ.
* Token/session không hợp lệ hoặc hết hạn.

## 403 Forbidden

Sử dụng khi:

* Đã đăng nhập.
* Authentication hợp lệ.
* Nhưng không có quyền thực hiện hành động.

Ví dụ:

```text
CUSTOMER
    ↓
DELETE /api/admin/products/10
    ↓
403 Forbidden
```

---

# 14. Không dùng UI làm security

Không được coi những cách sau là bảo mật:

```text
Ẩn nút Admin
Ẩn menu Admin
Ẩn route bằng React
Disable button
Kiểm tra role bằng JavaScript
```

Các cách trên chỉ phục vụ UX.

Backend vẫn phải kiểm tra authorization.

---

# 15. API phải chống IDOR

Không được để user truy cập dữ liệu người khác chỉ bằng cách thay ID.

Ví dụ nguy hiểm:

```text
/api/orders/100
/api/orders/101
/api/orders/102
```

Nếu user có thể thay:

```text
100 → 101
```

và đọc đơn của người khác thì đó là lỗi authorization.

Backend phải kiểm tra ownership.

---

# 16. Không cho CUSTOMER tự nâng quyền

Không cho phép:

```json
{
  "role": "ADMIN"
}
```

từ request đăng ký để trở thành ADMIN.

Đăng ký tài khoản mới phải mặc định:

```text
CUSTOMER
```

Việc cấp ADMIN phải được thực hiện bằng cơ chế quản trị an toàn.

---

# 17. Password và dữ liệu nhạy cảm

Authorization không được làm lộ:

* Password.
* Password hash.
* Token secret.
* Database password.
* API secret.
* Private key.

Không log các thông tin nhạy cảm.

---

# 18. Authorization Middleware

Python Backend nên có một cơ chế dùng chung để kiểm tra quyền.

Ví dụ logic:

```text
Request
   ↓
Authentication
   ↓
Current User
   ↓
Role Check
   ↓
Resource Ownership Check
   ↓
Controller/Service
```

Không copy-paste authorization logic một cách tùy tiện vào mọi route.

---

# 19. Database

Bảng user tối thiểu có thể chứa:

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

Schema cuối cùng phải được xác nhận trong database plan.

Role có thể được lưu dưới dạng:

```text
CUSTOMER
ADMIN
```

Không hard-code password.

---

# 20. Authorization Testing

Phải test cả trường hợp được phép và bị từ chối.

## CUSTOMER

```text
[PASS] Xem sản phẩm
[PASS] Thêm giỏ hàng
[PASS] Tạo đơn
[PASS] Xem đơn của mình

[DENY] Xem đơn người khác
[DENY] Thêm sản phẩm
[DENY] Xóa sản phẩm
[DENY] Quản lý category
[DENY] Xem toàn bộ user
[DENY] Gọi admin API
```

## ADMIN

```text
[PASS] Quản lý sản phẩm
[PASS] Quản lý category
[PASS] Xem toàn bộ đơn
[PASS] Cập nhật trạng thái đơn
[PASS] Quản lý user theo quyền được cấp
```

---

# 21. Security Principle

Luôn áp dụng:

```text
Default Deny
```

Nếu API chưa xác định rõ user có quyền hay không:

```text
DENY
```

Không mặc định:

```text
ALLOW
```

---

# 22. Definition of Done

Authorization chỉ được coi là hoàn thành khi:

* [ ] CUSTOMER được cấp đúng quyền.
* [ ] ADMIN được cấp đúng quyền.
* [ ] Protected API kiểm tra quyền ở Python.
* [ ] React không phải lớp bảo mật duy nhất.
* [ ] CUSTOMER không truy cập dữ liệu người khác.
* [ ] CUSTOMER không gọi thành công admin API.
* [ ] CUSTOMER không tự nâng role.
* [ ] HTTP 401/403 được xử lý đúng.
* [ ] Authorization middleware/dependency hoạt động.
* [ ] Có test allowed cases.
* [ ] Có test denied cases.
* [ ] Không lộ dữ liệu nhạy cảm.
