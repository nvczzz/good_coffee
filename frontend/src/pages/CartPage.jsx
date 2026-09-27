import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart.js';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import EmptyCart from '../components/cart/EmptyCart';
import Loading from '../components/common/Loading';

export default function CartPage() {
  const { items, cartCount, subtotal, loading, updateQuantity, removeFromCart, clearCart } = useCart();

  if (loading) {
    return <Loading message="Đang tải giỏ hàng..." />;
  }

  if (!items || items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="cart-page">
      <div className="cart-page__header">
        <div>
          <h1 className="cart-page__title">
            <ShoppingBag size={28} /> Giỏ Hàng Của Bạn
          </h1>
          <p className="cart-page__subtitle">
            Bạn đang chọn {cartCount} sản phẩm trong giỏ hàng
          </p>
        </div>

        <div className="cart-page__header-actions">
          <Link to="/menu" className="btn-secondary">
            <ArrowLeft size={16} /> Tiếp tục chọn món
          </Link>
          <button
            onClick={clearCart}
            className="btn-link clear-cart-btn"
            title="Xóa toàn bộ giỏ hàng"
          >
            <Trash2 size={16} /> Xóa tất cả
          </button>
        </div>
      </div>

      <div className="cart-page__grid">
        {/* Left: Cart Items List */}
        <div className="cart-items-list">
          {items.map((item) => (
            <CartItem
              key={item.id || item.product_id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeFromCart}
            />
          ))}
        </div>

        {/* Right: Cart Summary */}
        <div className="cart-summary-wrapper">
          <CartSummary subtotal={subtotal} itemCount={cartCount} />
        </div>
      </div>
    </div>
  );
}
