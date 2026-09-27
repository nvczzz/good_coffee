import React, { useState } from 'react';
import { Coffee, Trash2, Plus, Minus } from 'lucide-react';
import ProductPrice from '../product/ProductPrice';

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const [imageError, setImageError] = useState(false);

  if (!item || !item.product) return null;

  const product = item.product;
  const isInactive = product.status === 'INACTIVE';

  return (
    <div className={`cart-item ${isInactive ? 'is-inactive' : ''}`}>
      {/* Product Image */}
      <div className="cart-item__image-wrapper">
        {product.image_url && !imageError ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="cart-item__image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="cart-item__image-placeholder">
            <Coffee size={32} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="cart-item__info">
        <h4 className="cart-item__title">{product.name}</h4>
        <span className="cart-item__category">{product.category?.name || 'Cà Phê'}</span>
        <div className="cart-item__unit-price">
          Đơn giá: <ProductPrice price={product.price} />
        </div>
        {isInactive && <span className="cart-item__inactive-badge">Sản phẩm tạm ngưng</span>}
      </div>

      {/* Quantity controls */}
      <div className="cart-item__quantity">
        <button
          type="button"
          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
          className="cart-qty-btn"
          title="Giảm số lượng"
        >
          <Minus size={14} />
        </button>
        <span className="cart-qty-val">{item.quantity}</span>
        <button
          type="button"
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
          className="cart-qty-btn"
          title="Tăng số lượng"
          disabled={isInactive}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Subtotal & Delete */}
      <div className="cart-item__actions">
        <div className="cart-item__subtotal">
          <ProductPrice price={item.subtotal} />
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="cart-remove-btn"
          title="Xóa sản phẩm"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
