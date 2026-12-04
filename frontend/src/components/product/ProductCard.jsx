import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ProductPrice from './ProductPrice';
import { getProductImage } from '../../utils/product.js';

export { getProductImage };

// Thẻ hiển thị tóm tắt sản phẩm (ảnh, đánh giá, nhãn, giá và nút xem chi tiết)
export default function ProductCard({ product, index = 0 }) {
  const [imgSrc, setImgSrc] = useState(() => getProductImage(product));

  if (!product) return null;

  const categoryName = product.category?.name || 'Cà Phê';
  const isInactive = product.status === 'INACTIVE';
  const totalReviews = Number(product.total_reviews || 0);
  const averageRating = Number(product.average_rating || 0).toFixed(1);
  const isOnSale = Boolean(
    product.is_on_sale ||
      (product.original_price && Number(product.original_price) > Number(product.price))
  );
  const discountPercent = isOnSale
    ? Math.round(((Number(product.original_price) - Number(product.price)) / Number(product.original_price)) * 100)
    : 0;

  const handleImgError = () => {
    setImgSrc(FALLBACK_IMAGES.default);
  };

  return (
    <article
      className={`product-card ${isInactive ? 'is-inactive' : ''}`}
      style={{ '--card-index': Math.min(index, 8) }}
    >
      <Link to={`/product/${product.id}`} className="product-card__image-wrapper" aria-label={`Xem ${product.name}`}>
        <img
          src={imgSrc}
          alt={product.name}
          className="product-card__image"
          onError={handleImgError}
          loading="lazy"
        />
      </Link>

      <div className="product-card__content">
        <div className="product-card__meta-row">
          <span className="product-card__category-label">{categoryName}</span>
          {totalReviews > 0 && (
            <div className="product-card__rating" aria-label={`Đánh giá ${averageRating} trên 5 từ ${totalReviews} lượt`}>
              <Star size={13} className="star-icon" fill="currentColor" aria-hidden="true" />
              <span className="rating-val">{averageRating}</span>
              <span>({totalReviews})</span>
            </div>
          )}
        </div>

        <Link to={`/product/${product.id}`} className="product-card__title-link">
          <h3 className="product-card__title">{product.name}</h3>
        </Link>

        {(product.is_bestseller || product.is_new || isOnSale) && (
          <div className="product-tag-list">
            {product.is_bestseller && <span className="product-tag-pill tag-bestseller">Bán chạy</span>}
            {product.is_new && <span className="product-tag-pill tag-new">Mới</span>}
            {isOnSale && (
              <span className="product-tag-pill tag-sale">
                {discountPercent > 0 ? `Giảm ${discountPercent}%` : 'Khuyến mãi'}
              </span>
            )}
          </div>
        )}

        <p className="product-card__description">
          {product.description || 'Thức uống được pha chế tỉ mỉ từng giọt mang hương vị nồng nàn.'}
        </p>

        <div className="product-card__footer">
          <ProductPrice price={product.price} originalPrice={product.original_price} />

          <Link
            to={`/product/${product.id}`}
            className="btn-add-menu"
            aria-label={`Xem chi tiết ${product.name}`}
          >
            <span>Chi tiết</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
