import React from 'react';
import ProductCard from './ProductCard';

// Lưới hiển thị danh sách các thẻ sản phẩm
export default function ProductGrid({ products = [] }) {
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div className="products-grid">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}
