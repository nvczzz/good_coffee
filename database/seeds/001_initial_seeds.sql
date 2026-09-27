-- Initial Seed Data for Cafe Ordering System

USE `cafe_ordering_db`;

-- Seed Categories
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `status`) VALUES
(1, 'Cà Phê Truyền Thống', 'ca-phe-truyen-thong', 'Các món cà phê phin đậm đà hương vị Việt', 'ACTIVE'),
(2, 'Cà Phê Ý / Espresso', 'ca-phe-y-espresso', 'Các loại cà phê máy pha như Latte, Cappuccino', 'ACTIVE'),
(3, 'Cà Phê Đặc Biệt', 'ca-phe-dac-biet', 'Cà phê muối, cà phê trứng, cold brew sáng tạo', 'ACTIVE')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- Seed Initial Products
INSERT INTO `products` (`id`, `category_id`, `name`, `slug`, `description`, `price`, `status`) VALUES
(1, 1, 'Cà Phê Đen Đá Phin', 'ca-phe-den-da-phin', 'Cà phê phin nguyên chất đậm đà', 29000.00, 'ACTIVE'),
(2, 1, 'Cà Phê Sữa Đá Phin', 'ca-phe-sua-da-phin', 'Cà phê phin kết hợp sữa đặc ngọt béo', 35000.00, 'ACTIVE'),
(3, 2, 'Espresso Double', 'espresso-double', 'Shot Espresso đôi đậm đặc từ hạt Arabica & Robusta', 39000.00, 'ACTIVE'),
(4, 2, 'Cappuccino', 'cappuccino', 'Espresso hòa quyện lớp bọt sữa sánh mịn', 49000.00, 'ACTIVE'),
(5, 3, 'Cà Phê Muối', 'ca-phe-muoi', 'Cà phê thơm nồng kết hợp lớp kem muối béo mặn nhẹ', 45000.00, 'ACTIVE')
ON DUPLICATE KEY UPDATE `price` = VALUES(`price`);
