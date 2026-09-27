# Database Rules

# 1. General Rules

Database của project là:

```text
MySQL
```

Backend:

```text
Django + Django REST Framework
```

Frontend:

```text
React
```

React không được kết nối trực tiếp tới MySQL.

Kiến trúc bắt buộc:

```text
React
   ↓
Python Backend
   ↓
MySQL
```

---

# 2. Database Source of Truth

Database schema là nguồn sự thật cho cấu trúc dữ liệu.

Không được tự ý:

* Đổi tên bảng.
* Đổi tên column.
* Đổi kiểu dữ liệu.
* Xóa column.
* Thêm relationship.
* Đổi foreign key.

nếu chưa kiểm tra schema/plan hiện tại.

---

# 3. No Direct Database Access From Frontend

Không được:

```text
React → MySQL
```

Frontend chỉ giao tiếp với backend API.

Đúng:

```text
React
 ↓
REST API
 ↓
Python
 ↓
MySQL
```

Database credentials tuyệt đối không được đưa vào frontend.

---

# 4. Password

Tuyệt đối không lưu:

```text
password
```

dạng plaintext.

Chỉ lưu:

```text
password_hash
```

Không log password.

Không trả password/hash về frontend.

---

# 5. Roles

Role hiện tại:

```text
CUSTOMER
ADMIN
```

Tài khoản mới mặc định:

```text
CUSTOMER
```

Không cho client tự gửi:

```text
role = ADMIN
```

để nâng quyền.

---

# 6. Money

Tiền phải sử dụng kiểu dữ liệu chính xác.

Không dùng:

```text
FLOAT
DOUBLE
```

làm kiểu tiền chính nếu gây sai số.

Ưu tiên:

```text
DECIMAL
```

Giá trị tiền phải được tính ở backend.

Không tin:

```text
total_amount
```

do React gửi lên.

---

# 7. Order Price

Backend phải lấy giá từ database và tính lại:

```text
product price
× quantity
= subtotal
```

Sau đó tính:

```text
subtotal
+ shipping
- discount
= total
```

Không cho client quyết định giá cuối cùng.

---

# 8. Order Snapshot

`order_items` phải lưu thông tin cần thiết tại thời điểm đặt hàng.

Ví dụ:

```text
product_name
unit_price
quantity
subtotal
```

Không phụ thuộc hoàn toàn vào product hiện tại.

Sản phẩm đổi giá sau này không được làm thay đổi lịch sử đơn hàng.

---

# 9. Primary Key

Mỗi table phải có primary key.

Không tạo table nghiệp vụ không có cách xác định record duy nhất.

---

# 10. Foreign Key

Relationship giữa các bảng phải được bảo vệ bằng foreign key khi phù hợp.

Không lưu relationship chỉ bằng text nếu relationship đó cần integrity.

---

# 11. Referential Integrity

Không được tạo record con trỏ tới record cha không tồn tại.

Ví dụ:

```text
order_items.order_id
```

phải tham chiếu tới order hợp lệ.

---

# 12. Required Data

Các field bắt buộc phải được bảo vệ bằng:

* Backend validation.
* Database constraint khi phù hợp.

Không chỉ validate ở React.

---

# 13. Unique Data

Các dữ liệu cần unique phải được bảo vệ ở database.

Ví dụ:

```text
users.email
```

Không chỉ kiểm tra:

```text
if email_exists()
```

ở Python rồi bỏ qua database constraint.

---

# 14. SQL Injection

Không nối chuỗi SQL từ user input.

Không làm:

```python
query = "SELECT * FROM users WHERE email = '" + email + "'"
```

Phải sử dụng:

* Parameterized queries.
* ORM query methods.
* Safe database APIs.

---

# 15. Transactions

Các operation thay đổi nhiều bảng và cần tính nguyên tử phải dùng transaction.

Ví dụ:

```text
Create order
+
Create order items
+
Update cart
```

phải được xử lý nhất quán.

Nếu một bước lỗi:

```text
ROLLBACK
```

---

# 16. Order Integrity

Không được để xảy ra:

```text
Order tồn tại
nhưng không có order_items hợp lệ
```

hoặc:

```text
Payment thành công
nhưng order không tồn tại
```

Các flow liên quan phải được thiết kế transactionally.

---

# 17. Delete Rules

Không xóa cứng dữ liệu lịch sử một cách tùy tiện.

Đặc biệt:

```text
orders
order_items
payments
```

phải được bảo vệ.

Nếu sản phẩm ngừng bán:

```text
ACTIVE
 ↓
INACTIVE
```

thay vì xóa nếu xóa sẽ phá vỡ lịch sử.

---

# 18. Migrations

Mọi schema change phải được quản lý bằng migration.

Không tự ý sửa production database bằng tay mà không có migration/review.

Migration phải:

```text
Clear
Repeatable
Reviewable
Traceable
```

---

# 19. Environment

Không hard-code:

```text
DB_PASSWORD
DB_SECRET
DATABASE_URL
```

vào source code.

Database configuration phải sử dụng environment/configuration management.

---

# 20. Production Safety

Không được:

* Drop production database tùy tiện.
* Drop production table tùy tiện.
* Xóa dữ liệu production để test.
* Chạy destructive migration mà chưa review.
* Dùng test seed trên production.

---

# 21. Indexes

Không tạo index tùy tiện.

Index phải có lý do dựa trên:

* Query.
* Search.
* Join.
* Sort.
* Filter.
* Performance requirement.

---

# 22. Naming Convention

Tên database phải thống nhất.

Khuyến nghị:

```text
snake_case
```

Ví dụ:

```text
order_items
created_at
updated_at
password_hash
```

Không trộn:

```text
camelCase
PascalCase
snake_case
```

một cách tùy tiện.

---

# 23. Timestamps

Các bảng nghiệp vụ nên có timestamp phù hợp:

```text
created_at
updated_at
```

Không tự động thêm timestamp vào mọi bảng nếu không cần thiết.

---

# 24. API Database Boundary

Database logic không được rải trực tiếp khắp API controller.

Architecture nên tách:

```text
Route
 ↓
Service
 ↓
Repository / ORM
 ↓
Database
```

Controller không nên chứa toàn bộ SQL/business logic.

---

# 25. Business Logic

Business logic quan trọng phải nằm ở backend/service layer.

Không để React quyết định:

```text
Order total
Discount validity
User permission
Payment success
Order status transition
```

Database đảm bảo data integrity.

Backend đảm bảo business rules.

React đảm bảo UI/UX.

---

# 26. User Ownership

Mọi dữ liệu thuộc user phải có cách xác định owner.

Ví dụ:

```text
orders.user_id
carts.user_id
```

Backend phải kiểm tra ownership trước khi trả hoặc thay đổi dữ liệu.

---

# 27. Sensitive Data

Không lưu dữ liệu nhạy cảm nếu business requirement không cần.

Nếu cần lưu:

* Xác định mục đích.
* Giới hạn quyền truy cập.
* Bảo vệ dữ liệu.
* Không trả toàn bộ dữ liệu cho frontend.

---

# 28. Logging

Không log:

```text
password
password_hash
database_password
secret
private_key
authentication_secret
```

Database errors được log ở mức phù hợp nhưng không được làm lộ secret.

---

# 29. Testing

Mọi database feature quan trọng phải có test.

Tối thiểu kiểm tra:

```text
CRUD
Constraints
Foreign keys
Transactions
Ownership
Invalid input
Duplicate data
Rollback
```

---

# 30. No Fake Database Flow

Không được giả lập:

```text
"Order created successfully"
```

nếu database transaction thực tế chưa thành công.

Không sử dụng fake success cho production flow.

---

# 31. No Hard-coded Business Data

Không hard-code product data trong React nếu dữ liệu thuộc database.

Không làm:

```javascript
const products = [
    { name: "Coffee", price: 35000 }
]
```

cho production product flow nếu dữ liệu phải lấy từ MySQL.

Phải:

```text
React
 ↓
API
 ↓
Python
 ↓
MySQL
```

---

# 32. Schema Changes

Trước khi thay đổi schema:

```text
1. Kiểm tra requirements
2. Kiểm tra existing schema
3. Kiểm tra API
4. Kiểm tra frontend dependency
5. Tạo migration
6. Test migration
7. Review
```

Không sửa schema chỉ để "cho code chạy".

---

# 33. AI Rules

AI không được tự ý:

* Tạo bảng trùng chức năng.
* Tạo column trùng ý nghĩa.
* Đổi tên database field.
* Đổi relationship.
* Xóa dữ liệu.
* Thay đổi constraint.
* Bỏ foreign key để né lỗi.
* Bỏ validation để code chạy.
* Bỏ transaction để đơn giản hóa code.

Nếu phát hiện database design chưa đủ:

```text
STOP
↓
Explain missing requirement
↓
Propose design
↓
Wait for confirmation if change is architectural
```

---

# 34. Definition of Done

Một database feature chỉ được coi là hoàn thành khi:

* [ ] Schema đúng.
* [ ] Migration tồn tại.
* [ ] Foreign keys đúng.
* [ ] Constraints đúng.
* [ ] Backend validation đúng.
* [ ] Không SQL injection.
* [ ] Money type đúng.
* [ ] Transaction đúng nếu cần.
* [ ] Ownership được kiểm tra.
* [ ] Không lộ dữ liệu nhạy cảm.
* [ ] Không có fake success.
* [ ] Tests pass.
* [ ] API contract được cập nhật nếu cần.
* [ ] Documentation được cập nhật nếu schema thay đổi.
