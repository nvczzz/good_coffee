# PROJECT-STRUCTURE.md — Ứng dụng đặt hàng tại quán cà phê

## 1. Tổng quan dự án

**Dự án:** Đặt hàng tại quán cà phê

**Kiến trúc:**

```text
Giao diện React
       |
       | HTTP / HTTPS + JSON
       v
Django REST Framework API
       |
       | SQL / ORM
       v
Cơ sở dữ liệu MySQL
```

**Công nghệ chính:**

```text
Frontend
-> React

Backend
-> Django + Django REST Framework

Cơ sở dữ liệu
-> MySQL

Quản lý mã nguồn
-> Git + GitHub
```

**Vai trò chính:**

```text
CUSTOMER
ADMIN
```

Dự án là một ứng dụng web đặt đồ uống ưu tiên thiết kế cho thiết bị di động.

---

# 2. Cấu trúc thư mục gốc

Dự án gốc nên có cấu trúc sau:

```text
project/
|
├── .claude/
|
├── frontend/
|
├── backend/
|
├── database/
|
├── docs/
|
├── .env.example
├── .gitignore
├── CLAUDE.md
├── PROJECT-STRUCTURE.md
└── README.md
```

---

# 3. `.claude/` — Cấu hình AI của dự án

Thư mục `.claude` chứa cấu hình, hướng dẫn, kế hoạch, tài liệu tham khảo, quy tắc, lệnh, hook và kỹ năng dành riêng cho AI.

```text
.claude/
|
├── commands/
├── hooks/
├── plans/
├── references/
├── rules/
└── skills/
```

`.claude` không phải mã nguồn chạy ứng dụng.

Thư mục này giúp AI hiểu và làm việc nhất quán với dự án.

---

# 4. `.claude/commands/`

```text
.claude/
└── commands/
    └── README.md
```

**Mục đích:**

- Lưu các lệnh AI được nhà phát triển gọi thủ công.
- Lệnh chỉ được kích hoạt khi được yêu cầu rõ ràng.
- Mỗi lệnh thực hiện một quy trình được xác định rõ.

Lệnh không được chứa logic nghiệp vụ của ứng dụng.

Ví dụ lệnh trong tương lai:

```text
/create-feature
/check-api
/check-database
/test-project
/review-code
```

Chỉ tạo lệnh khi nó giúp thực hiện lại một quy trình hữu ích.

---

# 5. `.claude/hooks/`

```text
.claude/
└── hooks/
    └── README.md
```

**Mục đích:**

- Lưu quy trình AI hoặc quy trình dự án được tự động hóa.
- Hook có thể chạy khi xảy ra các sự kiện đã định nghĩa.
- Hook nên tự động hóa các kiểm tra hoặc quy trình lặp lại.

Ví dụ thời điểm kích hoạt:

```text
Trước khi triển khai
Sau khi triển khai
Sau khi sửa file
Trước khi kiểm thử
Sau khi kiểm thử
```

Hook không được bỏ qua quy tắc bảo mật hoặc quy tắc dự án.

---

# 6. `.claude/plans/`

Thư mục plans mô tả **cần xây dựng gì và cần thiết kế như thế nào trước khi triển khai**.

```text
.claude/
└── plans/
    ├── architecture.md
    ├── authentication.md
    ├── database.md
    ├── requirements.md
    └── README.md
```

## `requirements.md`

Chứa:

- Yêu cầu nghiệp vụ.
- Yêu cầu chức năng.
- Yêu cầu phi chức năng.
- Yêu cầu của khách hàng.
- Yêu cầu của quản trị viên.
- Phạm vi tính năng.
- Các tính năng nằm ngoài phạm vi.

Tệp trả lời câu hỏi:

```text
CHÚNG TA ĐANG XÂY DỰNG GÌ?
```

---

## `architecture.md`

Chứa:

- Kiến trúc hệ thống.
- Kiến trúc frontend.
- Kiến trúc backend.
- Kiến trúc cơ sở dữ liệu.
- Cách các tầng giao tiếp.
- Các quyết định công nghệ.
- Các ràng buộc kiến trúc quan trọng.

Tệp trả lời câu hỏi:

```text
HỆ THỐNG ĐƯỢC TỔ CHỨC NHƯ THẾ NÀO?
```

---

## `authentication.md`

Chứa:

- Đăng ký.
- Đăng nhập.
- Đăng xuất.
- Xử lý mật khẩu.
- Chiến lược session hoặc token.
- Luồng xác thực.
- Các tài nguyên được bảo vệ.

Tệp trả lời câu hỏi:

```text
HỆ THỐNG XÁC ĐỊNH NGƯỜI DÙNG NHƯ THẾ NÀO?
```

---

## `database.md`

Chứa:

- Thiết kế cơ sở dữ liệu.
- Các thực thể.
- Mối quan hệ.
- Khóa chính.
- Khóa ngoại.
- Chỉ mục.
- Ràng buộc.
- Vòng đời dữ liệu.
- Chiến lược migration.

Tệp trả lời câu hỏi:

```text
DỮ LIỆU CẦN LƯU TRỮ ĐƯỢC THIẾT KẾ NHƯ THẾ NÀO?
```

Phần triển khai SQL thực tế thuộc về thư mục `database/`, không thuộc `.claude/plans/`.

---

# 7. `.claude/references/`

Thư mục references chứa thông tin kỹ thuật và thiết kế chi tiết dùng trong quá trình triển khai ứng dụng.

```text
.claude/
└── references/
    ├── api-contract.md
    ├── ui-ux.md
    └── README.md
```

---

## `api-contract.md`

Định nghĩa hợp đồng giao tiếp giữa React và backend Python.

Chứa:

- Endpoint.
- HTTP method.
- Cấu trúc request.
- Cấu trúc response.
- Yêu cầu xác thực.
- Yêu cầu phân quyền.
- Response lỗi.
- HTTP status code.

Ví dụ:

```text
GET /api/products
GET /api/products/:id
POST /api/orders
GET /api/orders
GET /api/orders/:id
```

Phần triển khai backend thực tế thuộc về thư mục `backend/`.

---

## `ui-ux.md`

Chứa:

- Design system.
- Quy tắc bố cục.
- Màu sắc.
- Typography.
- Component.
- Cách giao diện hoạt động trên các kích thước màn hình.
- Luồng khách hàng.
- Luồng quản trị viên.
- Trạng thái đang tải.
- Trạng thái rỗng.
- Trạng thái lỗi.

Phần triển khai React thực tế thuộc về thư mục `frontend/`.

---

# 8. `.claude/rules/`

Thư mục rules định nghĩa các ràng buộc luôn cần tuân theo trong quá trình phát triển.

```text
.claude/
└── rules/
    ├── authorization.md
    ├── database.md
    ├── testing.md
    └── README.md
```

---

## `authorization.md`

Định nghĩa:

- Quyền của CUSTOMER.
- Quyền của ADMIN.
- Tài nguyên được bảo vệ.
- Quy tắc sở hữu.
- Kiểm tra vai trò.
- Các thao tác bị cấm.

Ví dụ:

```text
CUSTOMER
    ↓
Chỉ truy cập được đơn hàng của chính mình

CUSTOMER
    ↓
Không truy cập được API quản trị

ADMIN
    ↓
Chỉ truy cập được API quản trị được phép
```

---

## `database.md`

Định nghĩa quy tắc về:

- SQL.
- ORM.
- Transaction.
- Khóa ngoại.
- Tính toàn vẹn dữ liệu.
- Migration.
- Quy tắc đặt tên.
- Chỉ mục.
- Dữ liệu nhạy cảm.
- Các thao tác có tính phá hủy.

---

## `testing.md`

Định nghĩa các loại kiểm thử:

- Unit testing.
- API testing.
- Integration testing.
- Frontend testing.
- Authentication testing.
- Authorization testing.
- Database testing.
- End-to-end testing.

---

# 9. `.claude/skills/`

```text
.claude/
└── skills/
    └── README.md
```

Skills chứa các năng lực hoặc quy trình AI có thể tái sử dụng cho từng nhiệm vụ cụ thể.

Ví dụ:

```text
Phát triển frontend
Phát triển backend
Phát triển cơ sở dữ liệu
Triển khai giao diện
Kiểm thử API
Review code
```

Skill nên có phạm vi rõ ràng và có thể tái sử dụng.

Không sao chép toàn bộ tài liệu dự án vào mỗi skill.

---

# 10. `frontend/` — Ứng dụng React

Frontend chứa mọi thứ liên quan đến giao diện người dùng và tương tác phía máy khách.

## Cấu trúc đề xuất

```text
frontend/
|
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── services/
│   ├── store/
│   ├── types/
│   ├── utils/
│   └── router/
|
├── public/
|
├── package.json
└── ...
```

---

# 11. `frontend/src/assets/`

Chứa tài nguyên tĩnh của frontend:

```text
images
icons
fonts
logos
```

Ví dụ:

```text
assets/
├── images/
├── icons/
└── fonts/
```

Không lưu bí mật hoặc cấu hình backend trong thư mục này.

---

# 12. `frontend/src/components/`

Chứa các UI component có thể tái sử dụng.

Ví dụ:

```text
Navbar
Footer
Button
Input
Modal
ProductCard
ProductGrid
CartItem
OrderCard
Loading
ErrorMessage
```

Component nên được tái sử dụng khi có thể.

Tránh đưa các quy trình nghiệp vụ lớn vào component UI chung.

---

# 13. `frontend/src/pages/`

Chứa các trang hoặc màn hình của ứng dụng.

Trang dành cho khách hàng có thể gồm:

```text
Home
Menu
ProductDetail
Cart
Checkout
OrderConfirmation
Orders
OrderDetail
Profile
Login
Register
```

Trang dành cho quản trị viên có thể gồm:

```text
AdminDashboard
AdminProducts
AdminCategories
AdminOrders
AdminUsers
```

Trang thực tế phải tuân theo yêu cầu đã được phê duyệt.

---

# 14. `frontend/src/layouts/`

Chứa các bố cục trang có thể tái sử dụng.

Ví dụ:

```text
CustomerLayout
AdminLayout
AuthLayout
```

Layout chịu trách nhiệm tạo cấu trúc chung của trang.

---

# 15. `frontend/src/hooks/`

Chứa các React Hook có thể tái sử dụng.

Ví dụ:

```text
useAuth
useCart
useProducts
useOrders
useDebounce
```

Hook nên chứa hành vi phía máy khách có thể tái sử dụng.

---

# 16. `frontend/src/services/`

Chứa lớp giao tiếp với backend API.

Ví dụ:

```text
services/
├── api.js
├── authService.js
├── productService.js
├── cartService.js
├── orderService.js
└── adminService.js
```

Frontend giao tiếp với Python thông qua lớp này.

Frontend không được kết nối trực tiếp đến MySQL.

```text
SAI:

React → MySQL

ĐÚNG:

React → Python API → MySQL
```

---

# 17. `frontend/src/store/`

Chứa trạng thái toàn cục phía máy khách khi cần sử dụng thư viện quản lý state.

State có thể gồm:

```text
Authentication
Cart
User
UI state
```

Không nên đưa toàn bộ dữ liệu ứng dụng vào state toàn cục một cách không cần thiết.

---

# 18. `frontend/src/types/`

Chứa định nghĩa kiểu dữ liệu của frontend khi React sử dụng TypeScript hoặc mô hình kiểu tương tự.

Ví dụ:

```text
User
Product
Category
Cart
CartItem
Order
OrderItem
Payment
```

Kiểu dữ liệu frontend phải nhất quán với API contract.

---

# 19. `frontend/src/utils/`

Chứa các hàm tiện ích nhỏ có thể tái sử dụng.

Ví dụ:

```text
formatCurrency
formatDate
validation helpers
URL helpers
```

Không đặt logic nghiệp vụ lớn tại đây.

---

# 20. `frontend/src/router/`

Chứa cấu hình route của frontend.

Ví dụ:

```text
/
/menu
/products/:id
/cart
/checkout
/orders
/orders/:id
/login
/register

/admin
/admin/products
/admin/categories
/admin/orders
/admin/users
```

Route protection giúp cải thiện UX nhưng không phải cơ chế phân quyền cuối cùng.

Phân quyền backend mới là cơ chế có thẩm quyền.

---

# 21. `backend/` — REST API bằng Python

Backend chứa:

- REST API.
- Xác thực.
- Phân quyền.
- Logic nghiệp vụ.
- Validation.
- Truy cập cơ sở dữ liệu.
- Bảo mật.
- Xử lý lỗi.

## Cấu trúc đề xuất

```text
backend/
|
├── app/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── schemas/
│   ├── repositories/
│   ├── middleware/
│   ├── auth/
│   ├── database/
│   └── config/
|
├── tests/
|
├── requirements.txt
└── ...
```

Cấu trúc có thể được điều chỉnh theo framework Python được chọn.

---

# 22. `backend/app/routes/`

Định nghĩa route và endpoint của API.

Ví dụ:

```text
auth routes
product routes
category routes
cart routes
order routes
payment routes
admin routes
```

Route không nên chứa lượng lớn logic nghiệp vụ.

Route cần gọi service phù hợp để xử lý.

---

# 23. `backend/app/controllers/`

Chịu trách nhiệm xử lý API request và response trong kiến trúc có lớp controller.

Luồng điển hình:

```text
Request
   ↓
Controller
   ↓
Service
   ↓
Repository
   ↓
Database
```

Controller nên giữ mức mỏng và chỉ điều phối.

---

# 24. `backend/app/services/`

Chứa logic nghiệp vụ.

Ví dụ:

```text
AuthService
ProductService
CartService
OrderService
PaymentService
UserService
```

Quy tắc nghiệp vụ chủ yếu nên nằm ở đây thay vì trong route handler.

---

# 25. `backend/app/models/`

Chứa model hoặc entity của cơ sở dữ liệu khi backend sử dụng ORM.

Các model có thể gồm:

```text
User
Category
Product
ProductOption
Cart
CartItem
Order
OrderItem
Payment
```

Model phải tuân theo thiết kế cơ sở dữ liệu đã được phê duyệt.

---

# 26. `backend/app/schemas/`

Chứa schema cho request và response.

Ví dụ:

```text
UserCreate
UserLogin
ProductResponse
CartItemCreate
OrderCreate
OrderResponse
```

Schema có trách nhiệm validation và mô tả dữ liệu đi vào hoặc đi ra API.

---

# 27. `backend/app/repositories/`

Chứa logic truy cập cơ sở dữ liệu khi sử dụng repository pattern.

Ví dụ:

```text
UserRepository
ProductRepository
OrderRepository
CartRepository
```

Repository nên xử lý truy cập dữ liệu, không xử lý UI hoặc logic nghiệp vụ.

---

# 28. `backend/app/middleware/`

Chứa middleware dùng chung cho backend.

Ví dụ:

```text
Authentication middleware
Authorization middleware
Error handling
Request logging
CORS
```

Chỉ thêm middleware thực sự cần thiết cho kiến trúc.

---

# 29. `backend/app/auth/`

Chứa phần triển khai xác thực và phân quyền.

Có thể gồm:

```text
Password hashing
Token/session handling
Current user
Role checking
Permission checking
```

Bí mật xác thực phải lấy từ cấu hình môi trường.

---

# 30. `backend/app/database/`

Chứa cấu hình và kết nối cơ sở dữ liệu của backend.

Có thể gồm:

```text
connection
session
ORM configuration
database initialization
```

Backend kết nối với MySQL tại đây.

React không được kết nối trực tiếp tới lớp này.

---

# 31. `backend/app/config/`

Chứa cấu hình ứng dụng backend.

Cấu hình nên hỗ trợ biến môi trường.

Ví dụ:

```text
Database configuration
Application configuration
Authentication configuration
CORS configuration
```

Không được mã hóa cứng bí mật môi trường production.

---

# 32. `backend/tests/`

Chứa test của backend.

Cấu trúc đề xuất:

```text
tests/
├── auth/
├── products/
├── cart/
├── orders/
├── admin/
└── ...
```

Test cần kiểm tra cả kịch bản thành công và kịch bản không hợp lệ.

---

# 33. `database/` — MySQL

Thư mục database chứa phần triển khai cơ sở dữ liệu thực tế.

Cấu trúc đề xuất:

```text
database/
|
├── migrations/
├── seeds/
├── schema/
└── README.md
```

---

# 34. `database/migrations/`

Chứa các thay đổi schema của cơ sở dữ liệu theo thời gian.

Ví dụ:

```text
001_create_users.sql
002_create_categories.sql
003_create_products.sql
004_create_orders.sql
005_create_order_items.sql
```

Chiến lược migration phụ thuộc công cụ backend và cơ sở dữ liệu được chọn.

Không được xóa migration cũ một cách tùy tiện.

---

# 35. `database/seeds/`

Chứa dữ liệu seed để phát triển hoặc kiểm thử.

Ví dụ:

```text
admin user
customer users
coffee categories
coffee products
test orders
```

Dữ liệu seed không được chứa mật khẩu người dùng thật hoặc bí mật production.

---

# 36. `database/schema/`

Chứa định nghĩa schema cơ sở dữ liệu hoặc tài liệu schema được tạo ra.

Có thể gồm:

```text
schema.sql
constraints.sql
indexes.sql
```

Cách tổ chức phụ thuộc hệ thống migration được chọn.

Schema cơ sở dữ liệu phải nhất quán với:

```text
.claude/plans/database.md
```

và các model của backend.

---

# 37. `database/README.md`

Tài liệu cần mô tả:

- Cách tạo cơ sở dữ liệu.
- Cách chạy migration.
- Cách seed dữ liệu.
- Các biến môi trường bắt buộc.
- Cách thiết lập cơ sở dữ liệu development.
- Quy trình reset.

Các thao tác phá hủy phải được ghi chú rõ ràng.

---

# 38. `docs/`

Chứa tài liệu dự án chung dành cho nhà phát triển, không thuộc cấu hình AI `.claude`.

Ví dụ:

```text
docs/
├── setup.md
├── development.md
├── deployment.md
├── api.md
└── troubleshooting.md
```

Không sao chép tài liệu `.claude` một cách không cần thiết.

- Dùng `.claude/` cho hướng dẫn AI và quy tắc dự án.
- Dùng `docs/` cho tài liệu dành cho con người.

---

# 39. `.env.example`

Chứa các biến môi trường dưới dạng placeholder.

Ví dụ:

```text
DATABASE_HOST=
DATABASE_PORT=
DATABASE_NAME=
DATABASE_USER=
DATABASE_PASSWORD=

SECRET_KEY=

API_BASE_URL=
```

Không đặt thông tin đăng nhập thật trong file này.

Các file `.env` thực tế không được commit.

---

# 40. `.gitignore`

Phải bỏ qua các file như:

```text
.env
.env.local
node_modules/
__pycache__/
*.pyc
dist/
build/
.venv/
venv/
IDE temporary files
OS temporary files
```

`.gitignore` cụ thể phụ thuộc công cụ được chọn.

---

# 41. `README.md`

README ở thư mục gốc nên giải thích:

```text
Tổng quan dự án
Tính năng
Công nghệ
Cấu trúc dự án
Cài đặt
Thiết lập development
Biến môi trường
Chạy frontend
Chạy backend
Chạy cơ sở dữ liệu
Kiểm thử
Triển khai
```

README phải dễ hiểu với nhà phát triển mới tham gia dự án.

---

# 42. `CLAUDE.md`

`CLAUDE.md` là file hướng dẫn AI chính.

File này định nghĩa:

- Danh tính dự án.
- Kiến trúc.
- Quy tắc nghiệp vụ.
- Quy tắc bảo mật.
- Quy tắc cơ sở dữ liệu.
- Quy tắc API.
- Quy tắc UI/UX.
- Quy tắc kiểm thử.
- Quy trình phát triển.
- Định nghĩa “hoàn thành”.

AI phải đọc và tuân thủ `CLAUDE.md` trước khi thay đổi dự án có ý nghĩa.

---

# 43. Hướng phụ thuộc

Ứng dụng nên tuân theo hướng sau:

```text
┌─────────────────────┐
│      FRONTEND       │
│       React         │
└──────────┬──────────┘
           │
           │ HTTP / JSON
           ▼
┌─────────────────────┐
│       BACKEND       │
│       Python        │
└──────────┬──────────┘
           │
           │ SQL / ORM
           ▼
┌─────────────────────┐
│      DATABASE       │
│        MySQL        │
└─────────────────────┘
```

Không được:

```text
React → MySQL
```

Không được gửi thông tin đăng nhập MySQL cho trình duyệt.

---

# 44. Luồng dữ liệu chính

## Khách hàng xem sản phẩm

```text
Khách hàng
   ↓
React
   ↓
GET /api/products
   ↓
Python Backend
   ↓
Dịch vụ sản phẩm
   ↓
Dịch vụ truy cập sản phẩm
   ↓
MySQL
   ↓
Python Backend
   ↓
React
   ↓
Hiển thị sản phẩm
```

---

# 45. Luồng đặt hàng chính

```text
Khách hàng
   ↓
React
   ↓
Giỏ hàng
   ↓
Thanh toán
   ↓
POST /api/orders
   ↓
Python Backend
   ↓
Kiểm tra request
   ↓
Xác minh khách hàng
   ↓
Đọc sản phẩm từ MySQL
   ↓
Kiểm tra giá
   ↓
Tính tổng tiền
   ↓
Tạo đơn hàng
   ↓
Tạo chi tiết đơn hàng
   ↓
Tạo hoặc cập nhật trạng thái thanh toán
   ↓
Hoàn tất transaction
   ↓
Trả về đơn hàng
   ↓
React
   ↓
Xác nhận đơn hàng
```

---

# 46. Luồng quản trị viên

```text
ADMIN
   ↓
React quản trị
   ↓
Python API
   ↓
Xác thực
   ↓
Phân quyền
   ↓
Dịch vụ quản trị
   ↓
Repository
   ↓
MySQL
```

Tác vụ quản trị không được bỏ qua cơ chế phân quyền của backend.

---

# 47. Mối quan hệ cốt lõi của cơ sở dữ liệu

Mối quan hệ cấp cao dự kiến:

```text
users
  |
  ├────────────── orders
  │                   |
  │                   └──── order_items
  │                              |
  │                              └──── products
  |
  └────────────── cart
                       |
                       └──── cart_items
                                  |
                                  └──── products

categories
     |
     └──── products

orders
     |
     └──── payments
```

Đây chỉ là mối quan hệ khái niệm.

Cấu trúc cơ sở dữ liệu cuối cùng phải được định nghĩa trong:

```text
.claude/plans/database.md
```

và triển khai trong:

```text
database/
```

---

# 48. Cấu trúc theo vai trò

Ứng dụng có hai trải nghiệm người dùng chính.

```text
CUSTOMER
|
├── Home
├── Menu
├── Product Detail
├── Cart
├── Checkout
├── Orders
├── Order Detail
└── Profile
```

```text
ADMIN
|
├── Dashboard
├── Products
├── Categories
├── Orders
└── Users
```

Trang thực tế phải tuân theo yêu cầu đã được phê duyệt.

---

# 49. Thứ tự phát triển

Quá trình phát triển nói chung nên theo thứ tự sau:

```text
1. Yêu cầu
       ↓
2. Kiến trúc
       ↓
3. Thiết kế xác thực / phân quyền
       ↓
4. Thiết kế cơ sở dữ liệu
       ↓
5. Schema cơ sở dữ liệu
       ↓
6. Nền tảng backend
       ↓
7. Hợp đồng API
       ↓
8. API backend
       ↓
9. Nền tảng frontend
       ↓
10. Trang và component frontend
       ↓
11. Tích hợp xác thực
       ↓
12. Luồng sản phẩm
       ↓
13. Luồng giỏ hàng
       ↓
14. Luồng thanh toán
       ↓
15. Luồng đặt hàng
       ↓
16. Phần quản trị
       ↓
17. Kiểm thử
       ↓
18. Triển khai
```

Thứ tự này có thể thay đổi khi kiến trúc đã được phê duyệt yêu cầu trình tự khác.

---

# 50. Quản lý thay đổi

Khi thêm một tính năng mới, hãy xác định các tầng bị ảnh hưởng.

Ví dụ:

```text
Tính năng: Thêm kích thước cà phê

Yêu cầu
      ↓
Cơ sở dữ liệu
      ↓
Backend model
      ↓
Backend API
      ↓
API contract
      ↓
Frontend types
      ↓
Frontend UI
      ↓
Tests
```

Không chỉ triển khai giao diện hiển thị nếu tính năng yêu cầu thay đổi backend hoặc cơ sở dữ liệu.

---

# 51. Nguồn dữ liệu duy nhất

Sử dụng các nguồn sau cho từng trách nhiệm tương ứng:

```text
CLAUDE.md
→ Quy tắc chung của AI và dự án

.claude/plans/
→ Lập kế hoạch và kiến trúc dự án

.claude/references/
→ Tham chiếu API và UI/UX

.claude/rules/
→ Ràng buộc phát triển

frontend/
→ Phần triển khai React

backend/
→ Phần triển khai Python

database/
→ Phần triển khai MySQL

docs/
→ Tài liệu dành cho con người
```

---

# 52. Cấu trúc cuối cùng

Cấu trúc dự án dự kiến:

```text
cafe-ai-project-config-v2/
|
├── .claude/
│   ├── commands/
│   │   └── README.md
│   |
│   ├── hooks/
│   │   └── README.md
│   |
│   ├── plans/
│   │   ├── architecture.md
│   │   ├── authentication.md
│   │   ├── database.md
│   │   ├── requirements.md
│   │   └── README.md
│   |
│   ├── references/
│   │   ├── api-contract.md
│   │   ├── ui-ux.md
│   │   └── README.md
│   |
│   ├── rules/
│   │   ├── authorization.md
│   │   ├── database.md
│   │   ├── testing.md
│   │   └── README.md
│   |
│   └── skills/
│       └── README.md
|
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   └── router/
│   |
│   ├── public/
│   └── package.json
|
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── auth/
│   │   ├── database/
│   │   └── config/
│   |
│   ├── tests/
│   └── requirements.txt
|
├── database/
│   ├── migrations/
│   ├── seeds/
│   ├── schema/
│   └── README.md
|
├── docs/
|
├── .env.example
├── .gitignore
├── CLAUDE.md
├── PROJECT-STRUCTURE.md
└── README.md
```

---

# 53. Quy tắc quan trọng

1. React không được kết nối trực tiếp với MySQL.
2. Python Backend là lớp API và xử lý logic nghiệp vụ.
3. MySQL là nguồn dữ liệu duy nhất có tính lưu trữ lâu dài.
4. Xác thực và phân quyền là hai trách nhiệm khác nhau.
5. Phân quyền backend là cơ chế có thẩm quyền.
6. Quyền của Customer và Admin phải được tách biệt.
7. Không được tin tưởng giá tiền do trình duyệt gửi lên.
8. Giá tại thời điểm đặt hàng phải được lưu lại.
9. Bí mật không được commit.
10. Thay đổi cơ sở dữ liệu phải được tài liệu hóa.
11. Thay đổi API phải cập nhật API contract.
12. Thay đổi kiến trúc phải cập nhật tài liệu kiến trúc.
13. Không tạo chức năng giả.
14. Không viết lại code không liên quan.
15. Không thêm dependency không cần thiết.
16. Không tự bịa ra yêu cầu nghiệp vụ.
17. Không thực hiện thao tác phá hủy production nếu chưa có phê duyệt rõ ràng.
18. Giữ tài liệu và phần triển khai luôn đồng bộ.

---

# 54. Định nghĩa cấu trúc dự án đúng

Dự án được xem là có cấu trúc đúng khi:

```text
Cấu hình AI
        ↓
.claude/

Quy tắc dự án
        ↓
CLAUDE.md

Kiến trúc dự án
        ↓
PROJECT-STRUCTURE.md

Frontend
        ↓
React

Backend
        ↓
Python

Cơ sở dữ liệu
        ↓
MySQL

Tài liệu
        ↓
docs/
```

Dự án phải duy trì sự tách biệt rõ ràng giữa:

```text
Lập kế hoạch
Triển khai
Tài liệu
Cấu hình
Cơ sở dữ liệu
Frontend
Backend
```

Cấu trúc có thể phát triển khi dự án lớn dần, nhưng mọi thay đổi kiến trúc quan trọng phải được tài liệu hóa trước khi triển khai.
