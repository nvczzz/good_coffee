import React, { useState } from 'react';
import { ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import ProductPrice from '../product/ProductPrice';

export default function CartSummary({ subtotal, itemCount }) {
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const handleCheckoutClick = () => {
    setCheckoutNotice(true);
    setTimeout(() => setCheckoutNotice(false), 4000);
  };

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

      <button
        onClick={handleCheckoutClick}
        className="btn-primary checkout-btn"
        disabled={itemCount === 0}
      >
        <ShoppingBag size={20} />
        Tiến hành thanh toán <ArrowRight size={18} />
      </button>

      {checkoutNotice && (
        <div className="checkout-notice">
          <ShieldCheck size={18} />
          Tính năng Thanh toán (Checkout) sẽ được triển khai ở bước tiếp theo theo kế hoạch.
        </div>
      )}
    </div>
  );
}
