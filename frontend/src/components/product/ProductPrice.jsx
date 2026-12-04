import React from 'react';

// Hiển thị giá bán định dạng VNĐ kèm giá gốc gạch ngang nếu đang giảm giá
export default function ProductPrice({ price, originalPrice = null, className = '' }) {
  const numericPrice = typeof price === 'number' ? price : parseFloat(price) || 0;
  const numericOriginal = originalPrice !== null && originalPrice !== undefined ? parseFloat(originalPrice) : null;
  const hasDiscount = numericOriginal !== null && !Number.isNaN(numericOriginal) && numericOriginal > numericPrice;
  const formattedPrice = numericPrice.toLocaleString('vi-VN');

  return (
    <span className={`product-price-wrap ${className}`}>
      <span className="product-price">
        {formattedPrice} <span className="currency-symbol">đ</span>
      </span>
      {hasDiscount && (
        <del className="product-price-original">
          {numericOriginal.toLocaleString('vi-VN')} đ
        </del>
      )}
    </span>
  );
}
