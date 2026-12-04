import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, MapPin, Phone, Mail, Clock, ShieldCheck, Heart } from 'lucide-react';

// Chân trang hiển thị thông tin thương hiệu, liên kết nhanh và thông tin liên hệ
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        {/* Main Footer 4-Column Grid */}
        <div className="footer-grid">
          {/* Column 1: Brand Info */}
          <div className="footer-col footer-col-brand">
            <Link to="/" className="footer-logo">
              <div className="footer-logo-icon">
                <Coffee size={24} />
              </div>
              <div className="footer-logo-text">
                <span className="footer-heading">GOOD COFFEE</span>
              </div>
            </Link>
            <p className="footer-description">
              Những khoảnh khắc đẹp bắt đầu từ một tách cà phê ngon. 
              Thưởng thức tinh hoa hạt cà phê chọn lọc và trải nghiệm dịch vụ pha chế tận tâm.
            </p>
            <div className="footer-tagline-badge">
              <span>GOOD COFFEE · GOOD DAY</span>
            </div>
          </div>

          {/* Column 2: Về Chúng Tôi */}
          <div className="footer-col">
            <h4 className="footer-heading">Về Chúng Tôi</h4>
            <ul className="footer-links">
              <li><Link to="/">Trang Chủ</Link></li>
              <li><a href="#story">Câu Chuyện Thương Hiệu</a></li>
              <li><Link to="/menu">Thực Đơn Cà Phê</Link></li>
              <li><Link to="/orders">Đơn Hàng Của Tôi</Link></li>
            </ul>
          </div>

          {/* Column 3: Hỗ Trợ */}
          <div className="footer-col">
            <h4 className="footer-heading">Hỗ Trợ</h4>
            <ul className="footer-contact-list">
              <li>
                <MapPin size={16} className="contact-icon" />
                <span>123 Đường Nguyễn Du, Quận 1, TP. Hồ Chí Minh</span>
              </li>
              <li>
                <Phone size={16} className="contact-icon" />
                <span>1900 8888</span>
              </li>
              <li>
                <Mail size={16} className="contact-icon" />
                <span>support@goodcoffee.vn</span>
              </li>
              <li>
                <Clock size={16} className="contact-icon" />
                <span>07:00 - 22:30 (Hằng ngày)</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Kết Nối */}
          <div className="footer-col">
            <h4 className="footer-heading">Kết Nối Với Chúng Tôi</h4>
            <ul className="footer-links">
              <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer">Facebook</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a href="https://tiktok.com" target="_blank" rel="noopener noreferrer">TikTok</a></li>
            </ul>
            <div className="footer-commitments" style={{ marginTop: '0.5rem' }}>
              <div className="commitment-item">
                <ShieldCheck size={18} className="commitment-icon" />
                <div>
                  <strong>100% Hạt Tuyển Chọn</strong>
                  <p>Cà phê nguyên chất đạt tiêu chuẩn rang xay thủ công.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom">
          <p className="copyright-text">
            © {new Date().getFullYear()} <strong>GOOD COFFEE</strong>. All rights reserved. Good Coffee - Good Day.
          </p>
        </div>
      </div>
    </footer>
  );
}
