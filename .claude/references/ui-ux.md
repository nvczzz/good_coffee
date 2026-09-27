UI/UX Reference
1. Design Goal

Website phải tạo cảm giác:

Modern
Clean
Premium
Simple
Fast
Easy to order

Website tập trung vào trải nghiệm đặt cà phê.

2. Design Principle

Ưu tiên:

Clarity
Consistency
Accessibility
Responsive Design
Fast Interaction
Simple Navigation

Không sử dụng hiệu ứng quá mức làm ảnh hưởng tốc độ hoặc khả năng sử dụng.

3. Responsive

Thiết kế:

Mobile First

Phải hỗ trợ:

Mobile
Tablet
Desktop

Không được để:

Text tràn.
Button bị cắt.
Product card vỡ layout.
Navigation không sử dụng được.
Checkout khó thao tác trên mobile.
4. Main Pages

Customer:

Home
Products
Product Detail
Cart
Checkout
Login
Register
Profile
My Orders
Order Detail

Admin:

Dashboard
Products
Categories
Orders
Users
5. Navigation

Customer navigation phải dễ hiểu.

Các khu vực chính:

Home
Products
Cart
Orders
Account

Admin navigation:

Dashboard
Products
Categories
Orders
Users
6. Product Card

Product card nên hiển thị:

Image
Name
Category
Price
Status
Add to Cart

Button phải hoạt động thật.

Không tạo button chỉ để trang trí.

7. Product Detail

Product detail cần:

Image
Name
Description
Price
Quantity
Add to Cart

Nếu sản phẩm có option thì option phải được lấy từ backend/database.

8. Cart

Cart phải hiển thị:

Product
Image
Price
Quantity
Subtotal
Remove
Total
Checkout

Quantity control phải hoạt động thật.

9. Checkout

Checkout cần rõ ràng:

Customer information
Order items
Subtotal
Discount
Shipping fee
Total
Payment method
Place order

Total hiển thị cho user nhưng backend vẫn phải tính lại.

10. Loading

Sử dụng:

Loading
Skeleton
Disabled state

phù hợp với từng UI.

Không cho user click nhiều lần vào action tạo order.

11. Error

Error phải dễ hiểu.

Ví dụ:

Không thể tải sản phẩm.
Vui lòng thử lại.

Không hiển thị:

SQL syntax error...
Traceback...
Internal stack trace...
12. Empty State

Ví dụ:

Giỏ hàng trống.

Chưa có đơn hàng.

Không tìm thấy sản phẩm.

Mỗi empty state nên có action phù hợp.

13. Forms

Form phải có:

Label
Input
Validation
Error message
Loading state
Submit button

Validation phải dễ hiểu.

14. Accessibility

Phải chú ý:

Keyboard navigation.
Label cho input.
Alt text cho image.
Contrast.
Focus state.
Button rõ ràng.
Không dùng màu sắc là cách duy nhất để biểu thị trạng thái.
15. Admin UI

Admin dashboard phải ưu tiên:

Information density
Clear status
Search
Filter
Pagination
Action confirmation

Các thao tác destructive phải có confirmation khi phù hợp.

16. Design Consistency

Phải thống nhất:

Typography
Spacing
Border radius
Buttons
Cards
Forms
Colors
Icons
States

Không tạo mỗi page một style khác nhau.

17. Real Data

Production UI phải sử dụng dữ liệu thực từ API.

Không hard-code:

products
orders
users
prices

nếu những dữ liệu đó thuộc database.

Mock data chỉ được dùng trong development/test khi cần.