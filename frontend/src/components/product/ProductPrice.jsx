import React from 'react';

export default function ProductPrice({ price, className = '' }) {
  const numericPrice = typeof price === 'number' ? price : parseFloat(price) || 0;
  const formattedPrice = numericPrice.toLocaleString('vi-VN');

  return (
    <span className={`product-price ${className}`}>
      {formattedPrice} <span className="currency-symbol">đ</span>
    </span>
  );
}
