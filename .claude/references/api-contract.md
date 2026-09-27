API Contract
1. General

Frontend giao tiếp với Backend thông qua REST API.

Base URL:

/api

Frontend không được truy cập MySQL trực tiếp.

2. Authentication
Register
POST /api/auth/register

Request:

{
  "name": "Nguyen Van A",
  "email": "user@example.com",
  "password": "password"
}

Backend tự xác định:

role = CUSTOMER

Client không được tự đăng ký ADMIN.

Login
POST /api/auth/login

Request:

{
  "email": "user@example.com",
  "password": "password"
}

Response phải cung cấp authentication information theo cơ chế authentication được triển khai.

Không trả password hoặc password hash.

Current User
GET /api/auth/me

Dùng để lấy user hiện tại.

Logout
POST /api/auth/logout
3. Products
Get Products
GET /api/products

Có thể hỗ trợ:

?page=1
&limit=20
&search=coffee
&category_id=1
Get Product
GET /api/products/{id}
Create Product
POST /api/admin/products

ADMIN only.

Update Product
PATCH /api/admin/products/{id}

ADMIN only.

Delete/Deactivate Product
DELETE /api/admin/products/{id}

Nếu product đã được sử dụng trong order history, ưu tiên deactivate thay vì destructive delete.

4. Categories
GET /api/categories
POST /api/admin/categories
PATCH /api/admin/categories/{id}
DELETE /api/admin/categories/{id}

Admin endpoints yêu cầu ADMIN authorization.

5. Cart
Get Cart
GET /api/cart
Add Item
POST /api/cart/items

Request:

{
  "product_id": 1,
  "quantity": 2
}
Update Item
PATCH /api/cart/items/{id}
Remove Item
DELETE /api/cart/items/{id}
6. Orders
Create Order
POST /api/orders

Backend phải:

Validate user.
Validate cart.
Get product information from database.
Get current price.
Calculate total.
Create order.
Create order items.
Process cart state.
Commit transaction.

Frontend không quyết định total amount.

Get My Orders
GET /api/orders

Chỉ trả order thuộc current user.

Get My Order
GET /api/orders/{id}

Backend phải kiểm tra ownership.

7. Admin Orders
Get All Orders
GET /api/admin/orders

ADMIN only.

Get Order
GET /api/admin/orders/{id}

ADMIN only.

Update Order Status
PATCH /api/admin/orders/{id}/status

Request:

{
  "status": "CONFIRMED"
}

Backend phải kiểm tra transition hợp lệ.

8. Users
Get Users
GET /api/admin/users

ADMIN only.

Get User
GET /api/admin/users/{id}

ADMIN only.

9. Response Format

Success:

{
  "success": true,
  "data": {}
}

Error:

{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}

Response structure phải thống nhất toàn API.

10. HTTP Status
200 OK
201 Created
204 No Content
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error
11. API Rules

Không trả:

password
password_hash
database credentials
authentication secrets

API phải kiểm tra:

Authentication
Authorization
Ownership
Validation
Business rules

API contract phải được cập nhật khi endpoint hoặc request/response structure thay đổi.