# Project Requirements

# 1. Project Overview

## Project Name

Đặt hàng tại quán cà phê

## Project Type

Web application đặt hàng cà phê.

## Technology

```text
Frontend:
React

Backend:
Django + Django REST Framework

Database:
MySQL

Version Control:
Git + GitHub
```

---

# 2. Project Goals

Hệ thống cho phép khách hàng:

* Xem các sản phẩm cà phê.
* Xem thông tin chi tiết sản phẩm.
* Tìm kiếm sản phẩm.
* Lọc sản phẩm theo danh mục.
* Thêm sản phẩm vào giỏ hàng.
* Cập nhật số lượng.
* Xóa sản phẩm khỏi giỏ hàng.
* Đặt hàng.
* Theo dõi trạng thái đơn hàng.
* Xem lịch sử đơn hàng.
* Quản lý tài khoản cá nhân.

Hệ thống cho phép ADMIN:

* Đăng nhập quản trị.
* Quản lý sản phẩm.
* Quản lý danh mục.
* Quản lý người dùng.
* Quản lý đơn hàng.
* Cập nhật trạng thái đơn hàng.
* Xem thông tin thống kê cần thiết.

---

# 3. User Roles

Hệ thống có hai role chính:

```text
CUSTOMER
ADMIN
```

## CUSTOMER

Customer có thể:

* Đăng ký.
* Đăng nhập.
* Đăng xuất.
* Xem sản phẩm.
* Tìm kiếm sản phẩm.
* Xem chi tiết sản phẩm.
* Quản lý giỏ hàng.
* Tạo đơn hàng.
* Xem đơn hàng của chính mình.
* Xem lịch sử mua hàng.
* Quản lý thông tin cá nhân.

Customer không được:

* Truy cập Admin Dashboard.
* Quản lý sản phẩm.
* Quản lý user khác.
* Thay đổi trạng thái đơn hàng của người khác.
* Thay đổi role.

---

# 4. ADMIN

Admin có thể:

* Đăng nhập.
* Xem Dashboard.
* Quản lý sản phẩm.
* Thêm sản phẩm.
* Sửa sản phẩm.
* Ẩn/hiện sản phẩm.
* Quản lý danh mục.
* Quản lý đơn hàng.
* Cập nhật trạng thái đơn hàng.
* Xem danh sách user.
* Quản lý trạng thái user.

Admin không được:

* Xem password plaintext.
* Tự ý thay đổi password hash của user.
* Thực hiện các thao tác database nguy hiểm thông qua UI.

---

# 5. Authentication Requirements

Hệ thống phải hỗ trợ:

```text
Register
Login
Logout
Current User
```

Password phải được hash trước khi lưu database.

Không lưu password dạng plaintext.

Tài khoản mới mặc định:

```text
role = CUSTOMER
```

Client không được tự gửi role ADMIN khi đăng ký.

---

# 6. Product Requirements

Mỗi sản phẩm có tối thiểu:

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

Sản phẩm phải có:

* Tên.
* Giá.
* Hình ảnh.
* Mô tả.
* Danh mục.
* Trạng thái.

Trạng thái sản phẩm có thể gồm:

```text
ACTIVE
INACTIVE
```

Sản phẩm INACTIVE không hiển thị trong danh sách mua hàng thông thường.

---

# 7. Category Requirements

Category dùng để phân loại sản phẩm.

Ví dụ:

```text
Cà phê đen
Cà phê sữa
Cà phê đá
Cà phê đặc biệt
```

Admin có thể:

* Tạo category.
* Sửa category.
* Xóa hoặc vô hiệu hóa category khi phù hợp.
* Xem danh sách category.

---

# 8. Cart Requirements

Customer có thể:

* Thêm sản phẩm.
* Tăng số lượng.
* Giảm số lượng.
* Xóa sản phẩm.
* Xóa toàn bộ giỏ hàng.
* Xem tổng tiền.

Quantity phải lớn hơn 0.

Giá sản phẩm phải được lấy từ backend/database.

Frontend không được quyết định giá cuối cùng.

---

# 9. Order Requirements

Customer có thể tạo order từ cart.

Order phải lưu:

```text
user
products
quantity
unit price
subtotal
discount
shipping fee
total
customer information
note
status
created_at
updated_at
```

Order status có thể:

```text
PENDING
CONFIRMED
PREPARING
READY
COMPLETED
CANCELLED
```

Lịch sử đơn hàng phải giữ nguyên giá tại thời điểm đặt hàng.

---

# 10. Payment Requirements

Hệ thống có thể hỗ trợ:

```text
CASH
BANK_TRANSFER
ONLINE
```

Payment status:

```text
PENDING
PAID
FAILED
REFUNDED
```

Phương thức thanh toán cụ thể sẽ được triển khai theo requirement thực tế.

Frontend không được tự xác nhận payment thành công.

---

# 11. Search Requirements

Customer có thể tìm kiếm sản phẩm theo:

* Tên sản phẩm.
* Category khi phù hợp.

Search phải được thực hiện thông qua backend API.

Không hard-code danh sách sản phẩm trong React.

---

# 12. Responsive Requirements

Website phải hoạt động trên:

```text
Mobile
Tablet
Desktop
```

Thiết kế ưu tiên mobile-first.

Các thành phần quan trọng:

* Header.
* Navigation.
* Product grid.
* Product detail.
* Cart.
* Checkout.
* Order history.
* Admin dashboard.

---

# 13. Error Handling

Hệ thống phải xử lý:

* Invalid input.
* Unauthorized request.
* Forbidden request.
* Product not found.
* Order not found.
* Empty cart.
* Database error.
* Network error.
* Authentication error.

Không hiển thị stack trace hoặc secret cho người dùng.

---

# 14. Loading States

Frontend phải có trạng thái loading phù hợp cho:

* Login.
* Register.
* Product loading.
* Cart loading.
* Order creation.
* Admin actions.

Không để UI trông như bị treo khi API đang xử lý.

---

# 15. Empty States

Phải có UI cho:

```text
Không có sản phẩm
Giỏ hàng trống
Không có đơn hàng
Không có kết quả tìm kiếm
Không có dữ liệu admin
```

---

# 16. Security Requirements

Phải bảo vệ:

* Authentication.
* Authorization.
* Password.
* Database credentials.
* API endpoints.
* User ownership.
* Order ownership.

Backend không được tin tưởng dữ liệu quan trọng do frontend gửi.

---

# 17. Data Integrity

Database phải đảm bảo:

* Primary key.
* Foreign key.
* Unique constraint.
* Required fields.
* Transaction.
* Referential integrity.

---

# 18. Performance

Không tải toàn bộ database lên frontend khi không cần thiết.

Các danh sách lớn nên hỗ trợ:

* Pagination.
* Filtering.
* Searching.

Query database phải được tối ưu phù hợp.

---

# 19. Admin Requirements

Admin Dashboard tối thiểu có:

```text
Dashboard
Products
Categories
Orders
Users
```

Admin phải nhìn thấy trạng thái dữ liệu rõ ràng.

---

# 20. Definition of Done

Feature chỉ được coi là hoàn thành khi:

* [ ] Requirement được đáp ứng.
* [ ] Frontend hoạt động.
* [ ] Backend API hoạt động.
* [ ] Database hoạt động.
* [ ] Authentication được kiểm tra.
* [ ] Authorization được kiểm tra.
* [ ] Error handling được xử lý.
* [ ] Loading state được xử lý.
* [ ] Responsive.
* [ ] Không có dữ liệu giả nếu feature yêu cầu dữ liệu thật.
* [ ] Tests pass.
* [ ] Documentation được cập nhật nếu cần.
