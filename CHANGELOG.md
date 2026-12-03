# CHANGELOG — Đặt Hàng Tại Quán Cà Phê

All notable changes to this project are documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/).

---

## [1.0.0] — 2026-09-29

### Added

#### Customer Features
- **Authentication** — Đăng ký tài khoản, đăng nhập, đăng xuất bằng JWT (djangorestframework-simplejwt)
- **Menu** — Duyệt danh sách sản phẩm với phân trang, lọc theo danh mục, tìm kiếm theo tên/mô tả
- **Product Detail** — Xem chi tiết sản phẩm (tên, mô tả, giá, hình ảnh, danh mục)
- **Cart** — Giỏ hàng server-side: thêm/sửa/xóa sản phẩm, cập nhật số lượng (max 99)
- **Checkout** — Tạo đơn hàng từ giỏ hàng hoặc explicit items; điền thông tin giao hàng
- **Payment** — Hỗ trợ 3 phương thức: COD, BANK_TRANSFER, ONLINE (giả lập)
- **Payment Webhook** — Webhook endpoint với HMAC SHA256 signature verification và idempotency
- **Order History** — Xem danh sách đơn hàng của mình
- **Order Tracking** — Xem chi tiết và trạng thái đơn hàng real-time
- **Order Cancellation** — Hủy đơn hàng khi PENDING hoặc CONFIRMED

#### Admin Features
- **Admin Dashboard** — Thống kê: tổng doanh thu, số đơn theo trạng thái, tổng sản phẩm/danh mục
- **Category Management** — CRUD danh mục (với soft delete: ẩn nếu có sản phẩm)
- **Product Management** — CRUD sản phẩm (với soft delete: chuyển INACTIVE)
- **Order Management** — Xem/tìm kiếm/lọc đơn hàng; cập nhật trạng thái theo state machine

#### Backend/Infrastructure
- **Django REST Framework API** — Full REST API với consistent response format
- **JWT Authentication** — Access token (1 day) + Refresh token (7 days)
- **Role-based Authorization** — CUSTOMER, ADMIN roles với backend enforcement
- **Price Integrity** — Giá luôn lấy từ database, price snapshot lưu vào order_items
- **Transaction Safety** — `transaction.atomic()` cho order creation
- **Order Status Machine** — Strict transition rules: PENDING→CONFIRMED→PREPARING→READY→COMPLETED
- **Database** — MySQL 8.0 với utf8mb4, indexes, foreign key constraints
- **Docker Support** — Docker Compose với 3 services: db, backend, frontend
- **OpenAPI Docs** — Swagger UI tại `/api/docs/` (drf-spectacular)
- **SQLite Fallback** — Auto-fallback sang SQLite nếu MySQL không kết nối
- **Security Headers** — CORS, CSRF, XSS protection, security middleware
- **Static Files** — Whitenoise cho Django static files
- **Production Ready** — Gunicorn + Nginx multi-stage Docker build

#### Testing
- Backend test suite: auth, cart, categories/products, orders, payments, admin, health, foundation
- Authorization tests: customer/admin separation
- Payment security tests: signature verification, amount mismatch, idempotency

#### Documentation (this release)
- README.md
- docs/architecture.md
- docs/api.md
- docs/authentication.md
- docs/database.md
- docs/features.md
- docs/order-flow.md
- docs/payment.md
- docs/admin.md
- docs/environment.md
- docs/deployment.md
- docs/backup-recovery.md
- docs/testing.md
- docs/troubleshooting.md
- docs/coding-conventions.md
- docs/git-workflow.md
- docs/maintenance.md
- docs/release-checklist.md
- docs/documentation-audit.md
- CHANGELOG.md

---

## Legend

- **Added** — New features
- **Changed** — Changes to existing functionality
- **Fixed** — Bug fixes
- **Security** — Security-related fixes
- **Removed** — Removed features
- **Deprecated** — Features to be removed in future
