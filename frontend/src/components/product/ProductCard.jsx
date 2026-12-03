import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ProductPrice from './ProductPrice';

// High quality coffee imagery fallbacks
const FALLBACK_IMAGES = {
  den: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  sua: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  espresso: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80',
  cappuccino: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80',
  muoi: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80',
  latte: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=600&q=80',
  bacxiu: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80',
  americano: 'https://images.unsplash.com/photo-1551030173-122aabc4489c?auto=format&fit=crop&w=600&q=80',
  mocha: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=600&q=80',
  macchiato: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80',
  trung: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80',
  dua: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80',
  coldbrew: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
  coldbrewcam: 'https://images.unsplash.com/photo-1499961024600-ad094db305fe?auto=format&fit=crop&w=600&q=80',
  caramel: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=80',
  default: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
};

export function getProductImage(product) {
  if (product?.image_url && typeof product.image_url === 'string' && product.image_url.trim().length > 0) {
    return product.image_url;
  }
  const name = (product?.name || '').toLowerCase();
  const slug = (product?.slug || '').toLowerCase();

  if (name.includes('cold brew cam') || slug.includes('cold-brew-cam')) return FALLBACK_IMAGES.coldbrewcam;
  if (name.includes('cold brew') || slug.includes('cold-brew')) return FALLBACK_IMAGES.coldbrew;
  if (name.includes('macchiato') || slug.includes('macchiato')) return FALLBACK_IMAGES.macchiato;
  if (name.includes('caramel') || slug.includes('caramel')) return FALLBACK_IMAGES.caramel;
  if (name.includes('bạc xỉu') || slug.includes('bac-xiu')) return FALLBACK_IMAGES.bacxiu;
  if (name.includes('americano') || slug.includes('americano')) return FALLBACK_IMAGES.americano;
  if (name.includes('mocha') || slug.includes('mocha')) return FALLBACK_IMAGES.mocha;
  if (name.includes('trứng') || slug.includes('trung')) return FALLBACK_IMAGES.trung;
  if (name.includes('dừa') || slug.includes('dua')) return FALLBACK_IMAGES.dua;
  if (name.includes('muối') || slug.includes('muoi')) return FALLBACK_IMAGES.muoi;
  if (name.includes('sữa') || slug.includes('sua')) return FALLBACK_IMAGES.sua;
  if (name.includes('đen') || slug.includes('den')) return FALLBACK_IMAGES.den;
  if (name.includes('cappuccino') || slug.includes('cappuccino')) return FALLBACK_IMAGES.cappuccino;
  if (name.includes('espresso') || slug.includes('espresso')) return FALLBACK_IMAGES.espresso;
  if (name.includes('latte') || slug.includes('latte')) return FALLBACK_IMAGES.latte;

  return FALLBACK_IMAGES.default;
}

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
