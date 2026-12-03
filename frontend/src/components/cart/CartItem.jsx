import React, { useState } from 'react';
import { Coffee, Trash2, Plus, Minus } from 'lucide-react';
import ProductPrice from '../product/ProductPrice';

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const [imageError, setImageError] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);

  if (!item || !item.product) return null;

  const product = item.product;
  const isInactive = product.status === 'INACTIVE';

  const handleUpdateQuantity = async (newQty) => {
    if (updating || removing) return; // guard: ignore if already in-flight
    setUpdating(true);
    try {
      await onUpdateQuantity(item.id, newQty);
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async () => {
    if (updating || removing) return;
    setRemoving(true);
    try {
      await onRemove(item.id);
    } finally {
      setRemoving(false);
    }
  };

  const isDisabled = updating || removing || isInactive;

  return (
    <div className={`cart-item ${isInactive ? 'is-inactive' : ''} ${updating || removing ? 'is-updating' : ''}`}>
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
          onClick={() => handleUpdateQuantity(item.quantity - 1)}
          className="cart-qty-btn"
          title="Giảm số lượng"
          disabled={isDisabled}
          aria-disabled={isDisabled}
        >
          <Minus size={14} />
        </button>
        <span className="cart-qty-val">{updating ? '…' : item.quantity}</span>
        <button
          type="button"
          onClick={() => handleUpdateQuantity(item.quantity + 1)}
          className="cart-qty-btn"
          title="Tăng số lượng"
          disabled={isDisabled}
          aria-disabled={isDisabled}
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
          onClick={handleRemove}
          className="cart-remove-btn"
          title="Xóa sản phẩm"
          disabled={removing || updating}
          aria-disabled={removing || updating}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
