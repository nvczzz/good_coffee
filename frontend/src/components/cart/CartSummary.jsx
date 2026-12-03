import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import ProductPrice from '../product/ProductPrice';

export default function CartSummary({ subtotal, itemCount }) {
  return (
    <div className="cart-summary-card">
      <h3 className="cart-summary__title">Tóm tắt đơn hàng</h3>

      <div className="cart-summary__row">
        <span>Số lượng sản phẩm ({itemCount}):</span>
        <ProductPrice price={subtotal} />
      </div>

      <div className="cart-summary__row">
        <span>Phí giao hàng:</span>
        <span className="free-badge">Miễn phí</span>
      </div>

      <div className="cart-summary__divider" />

      <div className="cart-summary__row cart-summary__row--total">
        <span>Tổng cộng:</span>
        <ProductPrice price={subtotal} className="total-price-val" />
      </div>

      <Link
        to="/checkout"
        className={`btn-primary checkout-btn${itemCount === 0 ? ' btn-disabled' : ''}`}
        aria-disabled={itemCount === 0}
        onClick={(e) => itemCount === 0 && e.preventDefault()}
      >
        <ShoppingBag size={20} />
        Tiến hành đặt hàng <ArrowRight size={18} />
      </Link>

      <div className="cart-summary-security">
        <ShieldCheck size={16} />
        <span>Giá chính thức do Backend xác nhận</span>
      </div>
    </div>
  );
}
