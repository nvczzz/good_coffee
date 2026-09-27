import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function EmptyCart() {
  return (
    <div className="empty-cart-container">
      <ShoppingBag size={64} className="empty-cart-icon" />
      <h2>Giỏ hàng của bạn đang trống</h2>
      <p>Hãy chọn những món cà phê thơm ngon yêu thích từ thực đơn của quán nhé!</p>
      <Link to="/menu" className="btn-primary continue-shopping-btn">
        Khám Phá Thực Đơn <ArrowRight size={18} />
      </Link>
    </div>
  );
}
