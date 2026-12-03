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
(5, 3, 'Cà Phê Muối', 'ca-phe-muoi', 'Cà phê thơm nồng kết hợp lớp kem muối béo mặn nhẹ', 45000.00, 'ACTIVE'),
(6, 1, 'Bạc Xỉu', 'bac-xiu', 'Sự kết hợp giữa cà phê phin, sữa tươi và sữa đặc với vị ngọt béo dịu nhẹ', 32000.00, 'ACTIVE'),
(7, 2, 'Americano', 'americano', 'Espresso pha loãng với nước nóng, giữ trọn hương thơm và vị đắng nhẹ', 39000.00, 'ACTIVE'),
(8, 2, 'Caffe Latte', 'caffe-latte', 'Espresso kết hợp sữa tươi nóng và lớp bọt sữa mịn', 45000.00, 'ACTIVE'),
(9, 2, 'Mocha', 'mocha', 'Sự hòa quyện giữa Espresso, chocolate và sữa tươi béo mịn', 49000.00, 'ACTIVE'),
(10, 2, 'Caramel Macchiato', 'caramel-macchiato', 'Espresso kết hợp sữa tươi, caramel ngọt dịu và lớp bọt sữa', 49000.00, 'ACTIVE'),
(11, 3, 'Cà Phê Trứng', 'ca-phe-trung', 'Cà phê phin đậm đà kết hợp lớp kem trứng đánh bông béo mịn', 45000.00, 'ACTIVE'),
(12, 3, 'Cà Phê Dừa', 'ca-phe-dua', 'Cà phê đậm vị kết hợp nước cốt dừa béo ngậy và hương dừa tự nhiên', 45000.00, 'ACTIVE'),
(13, 3, 'Cold Brew', 'cold-brew', 'Cà phê Arabica ủ lạnh trong thời gian dài, mang hương vị dịu nhẹ', 42000.00, 'ACTIVE'),
(14, 3, 'Cold Brew Cam', 'cold-brew-cam', 'Cà phê ủ lạnh kết hợp hương cam tươi mát và vị chua ngọt hài hòa', 45000.00, 'ACTIVE'),
(15, 3, 'Cà Phê Caramel', 'ca-phe-caramel', 'Cà phê kết hợp caramel thơm ngọt, tạo hậu vị béo và đậm đà', 42000.00, 'ACTIVE')
ON DUPLICATE KEY UPDATE `price` = VALUES(`price`);
