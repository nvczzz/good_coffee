import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ArrowRight, Plus } from 'lucide-react';
import ProductPrice from './ProductPrice';
import { useCart } from '../../hooks/useCart.js';

export default function ProductCard({ product }) {
  const [imageError, setImageError] = useState(false);
  const { addToCart } = useCart();

  if (!product) return null;

  const categoryName = product.category?.name || 'Cà Phê';
  const isInactive = product.status === 'INACTIVE';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInactive) {
      addToCart(product, 1);
    }
  };

  return (
    <div className={`product-card ${isInactive ? 'is-inactive' : ''}`}>
      <div className="product-card__image-wrapper">
        {product.image_url && !imageError ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="product-card__image"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="product-card__image-placeholder">
            <Coffee size={48} className="placeholder-icon" />
          </div>
        )}
        <span className="product-card__category-badge">{categoryName}</span>
        {isInactive && <span className="product-card__status-badge">Tạm ngưng</span>}
      </div>

      <div className="product-card__content">
        <h3 className="product-card__title">{product.name}</h3>
        <p className="product-card__description">
          {product.description || 'Thức uống thơm ngon được chế biến theo công thức chuẩn vị.'}
        </p>

        <div className="product-card__footer">
          <ProductPrice price={product.price} />
          
          <div className="product-card__btn-group">
            <button
              onClick={handleQuickAdd}
              disabled={isInactive}
              className="btn-secondary product-card__quick-add-btn"
              title="Thêm nhanh vào giỏ hàng"
            >
              <Plus size={16} />
            </button>
            <Link
              to={`/product/${product.id}`}
              className="btn-primary product-card__btn"
              title="Xem chi tiết sản phẩm"
            >
              Chi tiết <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
