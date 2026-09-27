# Database Design Plan

# 1. Project

## Project Name

Đặt hàng tại quán cà phê

## Technology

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

Database là nguồn lưu trữ dữ liệu chính của hệ thống.

React không được kết nối trực tiếp tới MySQL.

Kiến trúc:

```text
React
   ↓
HTTP / REST API
   ↓
Python Backend
   ↓
Database Layer
   ↓
MySQL
```

---

# 2. Database Objectives

Database phải lưu trữ và quản lý:

* Người dùng.
* Role và trạng thái tài khoản.
* Danh mục cà phê.
* Sản phẩm cà phê.
* Tùy chọn sản phẩm nếu có.
* Giỏ hàng.
* Sản phẩm trong giỏ hàng.
* Đơn hàng.
* Chi tiết đơn hàng.
* Thanh toán.
* Thông tin cần thiết cho quá trình xử lý đơn hàng.

Database phải đảm bảo:

* Data integrity.
* Consistency.
* Referential integrity.
* Không mất dữ liệu đơn hàng quan trọng.
* Không tạo dữ liệu mâu thuẫn.
* Có thể mở rộng trong tương lai.

---

# 3. Main Entities

Các entity chính:

```text
users
categories
products
carts
cart_items
orders
order_items
payments
```

Có thể bổ sung entity mới khi requirements phát sinh.

Không tự ý tạo bảng mới nếu chưa có lý do nghiệp vụ rõ ràng.

---

# 4. Entity Relationship

Quan hệ tổng quát:

```text
users
  │
  ├───────────────┐
  │               │
  ↓               ↓
carts           orders
  │               │
  ↓               ↓
cart_items    order_items
  │               │
  └──────→ products ←────── categories

orders
  │
  ↓
payments
```

Chi tiết:

```text
users 1 ─── N orders

users 1 ─── 1 carts

carts 1 ─── N cart_items

products 1 ─── N cart_items

categories 1 ─── N products

orders 1 ─── N order_items

products 1 ─── N order_items

orders 1 ─── N payments
```

Quan hệ thực tế phải được xác nhận trong schema cuối cùng.

---

# 5. Users

Bảng:

```text
users
```

Mục đích:

Lưu thông tin tài khoản người dùng.

Dự kiến:

```text
id
name
email
password_hash
role
status
created_at
updated_at
```

## Role

Hiện tại:

```text
CUSTOMER
ADMIN
```

Tài khoản đăng ký mới mặc định:

```text
CUSTOMER
```

Không cho client tự đăng ký ADMIN.

## Status

Có thể sử dụng:

```text
ACTIVE
INACTIVE
BLOCKED
```

Chỉ thêm trạng thái nếu business requirement cần.

---

# 6. Categories

Bảng:

```text
categories
```

Mục đích:

Phân loại sản phẩm cà phê.

Dự kiến:

```text
id
name
slug
description
status
created_at
updated_at
```

Ví dụ:

```text
Cà phê đen
Cà phê sữa
Cà phê đá
Cà phê đặc biệt
```

Category phải có cơ chế tránh duplicate name/slug theo business rule.

---

# 7. Products

Bảng:

```text
products
```

Mục đích:

Lưu thông tin sản phẩm cà phê.

Dự kiến:

```text
id
category_id
name
slug
description
price
image_url
status
created_at
updated_at
```

Quan hệ:

```text
categories
     │
     │ 1:N
     ↓
products
```

`category_id` là foreign key tới category.

---

# 8. Product Price

Giá tiền phải được lưu bằng kiểu dữ liệu chính xác cho tiền tệ.

Không sử dụng:

```text
FLOAT
DOUBLE
```

cho giá tiền nếu có thể gây sai số.

Ưu tiên kiểu:

```text
DECIMAL
```

Ví dụ:

```text
DECIMAL(12,2)
```

Precision/scale thực tế phải phù hợp với business requirements.

---

# 9. Product Status

Sản phẩm có thể có:

```text
ACTIVE
INACTIVE
```

hoặc trạng thái phù hợp với business requirement.

Không nhất thiết phải xóa sản phẩm khỏi database khi sản phẩm ngừng bán.

Có thể chuyển trạng thái:

```text
ACTIVE
 ↓
INACTIVE
```

để giữ lịch sử và tránh phá vỡ foreign key của order cũ.

---

# 10. Cart

Bảng:

```text
carts
```

Mục đích:

Lưu giỏ hàng của user.

Dự kiến:

```text
id
user_id
created_at
updated_at
```

Quan hệ:

```text
users
  │
  │ 1:1
  ↓
carts
```

Một user có thể có một active cart tùy business design.

---

# 11. Cart Items

Bảng:

```text
cart_items
```

Mục đích:

Lưu các sản phẩm trong giỏ hàng.

Dự kiến:

```text
id
cart_id
product_id
quantity
created_at
updated_at
```

Quan hệ:

```text
carts
  │
  │ 1:N
  ↓
cart_items
  │
  │ N:1
  ↓
products
```

`quantity` phải lớn hơn 0.

---

# 12. Orders

Bảng:

```text
orders
```

Mục đích:

Lưu thông tin đơn hàng.

Dự kiến:

```text
id
user_id
status
subtotal
discount
shipping_fee
total_amount
customer_name
customer_phone
customer_address
note
created_at
updated_at
```

Quan hệ:

```text
users
  │
  │ 1:N
  ↓
orders
```

---

# 13. Order Status

Đơn hàng có thể có các trạng thái:

```text
PENDING
CONFIRMED
PREPARING
READY
COMPLETED
CANCELLED
```

Luồng thông thường:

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

Có thể:

```text
PENDING → CANCELLED
CONFIRMED → CANCELLED
```

Việc chuyển trạng thái phải tuân theo business rule.

Không cho frontend tự ý thay đổi trạng thái đơn hàng.

---

# 14. Order Items

Bảng:

```text
order_items
```

Mục đích:

Lưu từng sản phẩm thuộc một đơn hàng.

Dự kiến:

```text
id
order_id
product_id
product_name
unit_price
quantity
subtotal
```

Quan hệ:

```text
orders
  │
  │ 1:N
  ↓
order_items
  │
  │ N:1
  ↓
products
```

---

# 15. Order Snapshot

Đây là quy tắc quan trọng.

Không được phụ thuộc hoàn toàn vào dữ liệu `products` hiện tại để hiển thị đơn hàng cũ.

Ví dụ:

```text
Ngày 01:
Cà phê sữa = 35.000đ

Khách đặt:
1 × Cà phê sữa
```

Sau đó:

```text
Ngày 10:
Cà phê sữa = 40.000đ
```

Đơn hàng ngày 01 vẫn phải có:

```text
product_name = Cà phê sữa
unit_price = 35.000
quantity = 1
subtotal = 35.000
```

Do đó `order_items` phải lưu snapshot cần thiết tại thời điểm đặt hàng.

---

# 16. Order Total

Không tin tổng tiền do React gửi lên.

Ví dụ frontend gửi:

```json
{
  "total_amount": 10000
}
```

Backend không được mặc định tin giá trị này.

Backend phải:

```text
Request
 ↓
Validate products
 ↓
Get prices from MySQL
 ↓
Calculate subtotal
 ↓
Calculate discount
 ↓
Calculate shipping
 ↓
Calculate total
 ↓
Create order
```

Server là nguồn tính toán giá cuối cùng.

---

# 17. Payments

Bảng:

```text
payments
```

Mục đích:

Lưu thông tin thanh toán.

Dự kiến:

```text
id
order_id
method
status
amount
transaction_reference
paid_at
created_at
updated_at
```

Payment method có thể phát triển thành:

```text
CASH
BANK_TRANSFER
ONLINE
```

Chỉ triển khai phương thức thực tế khi requirements xác định.

---

# 18. Payment Status

Ví dụ:

```text
PENDING
PAID
FAILED
REFUNDED
```

Trạng thái payment phải được quản lý theo payment flow thực tế.

Không cho frontend tự gửi:

```text
status = PAID
```

và coi đó là thanh toán thành công.

---

# 19. Foreign Keys

Các quan hệ quan trọng:

```text
products.category_id
    → categories.id

carts.user_id
    → users.id

cart_items.cart_id
    → carts.id

cart_items.product_id
    → products.id

orders.user_id
    → users.id

order_items.order_id
    → orders.id

order_items.product_id
    → products.id

payments.order_id
    → orders.id
```

Foreign key phải được thiết kế rõ ràng.

---

# 20. Primary Keys

Mỗi bảng phải có primary key.

Ví dụ:

```text
users.id
categories.id
products.id
carts.id
cart_items.id
orders.id
order_items.id
payments.id
```

Kiểu ID phải được thống nhất toàn project.

Không tự ý sử dụng nhiều kiểu ID khác nhau nếu không có lý do.

---

# 21. Unique Constraints

Các trường cần unique phải được xác định rõ.

Ví dụ:

```text
users.email
categories.slug
products.slug
```

Tùy business requirement có thể có thêm unique constraint.

Không chỉ kiểm tra duplicate ở React.

Database/backend phải bảo vệ dữ liệu.

---

# 22. Indexes

Index cần được tạo cho các field thường xuyên:

```text
users.email
products.category_id
products.slug
orders.user_id
orders.status
order_items.order_id
cart_items.cart_id
payments.order_id
```

Không tạo index bừa bãi.

Index phải dựa trên query pattern thực tế.

---

# 23. Transactions

Các thao tác quan trọng phải sử dụng transaction khi cần.

Ví dụ tạo order:

```text
BEGIN
   ↓
Create order
   ↓
Create order_items
   ↓
Update cart
   ↓
Create payment record
   ↓
COMMIT
```

Nếu có lỗi:

```text
ROLLBACK
```

Không để database ở trạng thái:

```text
orders đã tạo
nhưng order_items chưa tạo
```

---

# 24. Concurrency

Các thao tác liên quan đến:

* Inventory nếu có.
* Quantity.
* Order.
* Payment.
* Cart.

phải được xem xét về race condition và transaction.

Không giả định rằng chỉ có một request tại một thời điểm.

---

# 25. Soft Delete

Không xóa cứng dữ liệu quan trọng nếu việc xóa có thể phá vỡ lịch sử.

Đặc biệt:

```text
products
orders
order_items
payments
```

Có thể dùng:

```text
status
is_active
deleted_at
```

tùy thiết kế.

Order/payment history phải được bảo toàn.

---

# 26. Migrations

Database schema phải được quản lý bằng migration.

Không chỉnh production database bằng cách sửa tay mà không ghi nhận thay đổi.

Mỗi thay đổi schema phải:

```text
Migration
 ↓
Review
 ↓
Apply
 ↓
Test
```

---

# 27. Seed Data

Development có thể có seed data.

Ví dụ:

```text
Admin test account
Sample categories
Sample coffee products
```

Nhưng:

* Không dùng password production.
* Không đưa secret thật vào seed.
* Không để test data gây nhầm với production data.

---

# 28. Environment Variables

Thông tin kết nối MySQL không được hard-code.

Ví dụ:

```text
DB_HOST
DB_PORT
DB_NAME
DB_USER
DB_PASSWORD
```

Secret phải nằm trong environment/configuration phù hợp.

Không commit:

```text
.env
```

nếu file chứa secret thật.

---

# 29. Backend Database Access

React:

```text
❌ React → MySQL
```

Phải là:

```text
React
 ↓
Python API
 ↓
Service
 ↓
Repository/ORM
 ↓
MySQL
```

Database credentials chỉ tồn tại ở backend/environment.

---

# 30. API và Database

API phải dựa trên database design.

Ví dụ:

```text
GET /api/products
        ↓
products

POST /api/orders
        ↓
orders
order_items

GET /api/orders/my-orders
        ↓
users
orders
order_items
products
```

Không thiết kế API mâu thuẫn với database schema.

---

# 31. Authentication Database

Authentication sử dụng:

```text
users
```

Các thông tin authentication liên quan:

```text
id
email
password_hash
role
status
```

Không lưu plaintext password.

---

# 32. Data Ownership

Orders:

```text
orders.user_id
```

phải xác định owner của order.

Backend sử dụng owner để kiểm tra:

```text
Customer
   ↓
Order
   ↓
user_id == current_user.id
```

Không cho phép truy cập chỉ dựa vào order ID.

---

# 33. Database Environment

Có thể có:

```text
Development
Testing
Production
```

Mỗi environment phải có database/configuration phù hợp.

Không dùng production database cho development nếu không có cơ chế bảo vệ dữ liệu rõ ràng.

---

# 34. Backup

Production database cần có backup strategy.

Cần xác định:

* Backup frequency.
* Retention.
* Restore procedure.
* Monitoring.
* Disaster recovery.

Đây là requirement vận hành, không phải chỉ là code feature.

---

# 35. Database Testing

Phải test:

```text
Primary key
Foreign key
Unique constraint
Required fields
Invalid data
Order transaction
Payment relationship
User ownership
```

Phải kiểm tra cả:

```text
Valid data
Invalid data
Duplicate data
Missing relation
Concurrent request
Rollback
```

---

# 36. Definition of Done

Database design chỉ được coi là hoàn thành khi:

* [ ] Entity được xác định.
* [ ] Relationship được xác định.
* [ ] Primary key được xác định.
* [ ] Foreign key được xác định.
* [ ] Data types được xác định.
* [ ] Unique constraints được xác định.
* [ ] Indexes được xác định.
* [ ] Order snapshot được thiết kế.
* [ ] Price calculation được server-side.
* [ ] Transaction được xác định cho operation cần thiết.
* [ ] Migration strategy được xác định.
* [ ] Seed strategy được xác định.
* [ ] Environment configuration được xác định.
* [ ] Backup strategy được xác định cho production.
* [ ] Database tests được xác định.
