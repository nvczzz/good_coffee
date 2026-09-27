import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Coffee, ShoppingBag, Plus, Minus, CheckCircle, AlertCircle } from 'lucide-react';
import productService from '../services/productService';
import ProductPrice from '../components/product/ProductPrice';
import Loading from '../components/common/Loading';
import ErrorState from '../components/common/ErrorState';

import { useCart } from '../hooks/useCart.js';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [is404, setIs404] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      setIs404(false);

      const res = await productService.getProductById(id);

      if (res.success && res.data) {
        setProduct(res.data);
      } else {
        if (res.error?.code === 'NOT_FOUND' || res.error?.code === 'HTTP_404') {
          setIs404(true);
        } else {
          setError(res.error?.message || 'Không thể tải thông tin sản phẩm.');
        }
      }
      setLoading(false);
    }

    loadProduct();
  }, [id]);

  const handleDecreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncreaseQuantity = () => {
    setQuantity((prev) => Math.min(99, prev + 1));
  };

  const handleAddToCart = () => {
    if (product && !isInactive) {
      addToCart(product, quantity);
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 3000);
    }
  };


  if (loading) {
    return <Loading message="Đang tải chi tiết sản phẩm..." />;
  }

  if (is404) {
    return (
      <div className="product-detail-404">
        <AlertCircle size={48} className="error-icon" />
        <h2>Sản phẩm không tồn tại</h2>
        <p>Rất tiếc, sản phẩm bạn tìm kiếm không còn tồn tại hoặc đã bị gỡ khỏi thực đơn.</p>
        <Link to="/menu" className="btn-primary">
          <ArrowLeft size={16} /> Quay lại Thực Đơn
        </Link>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  if (!product) return null;

  const isInactive = product.status === 'INACTIVE';
  const categoryName = product.category?.name || 'Cà Phê';

  return (
    <div className="product-detail-page">
      <div className="breadcrumb">
        <Link to="/menu" className="breadcrumb-link">
          <ArrowLeft size={16} /> Thực đơn
        </Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{product.name}</span>
      </div>

      <div className="product-detail-card">
        {/* Left: Product Image */}
        <div className="product-detail__image-container">
          {product.image_url && !imageError ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="product-detail__image"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="product-detail__image-placeholder">
              <Coffee size={80} className="placeholder-icon" />
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="product-detail__info">
          <div className="product-detail__category-badge">{categoryName}</div>
          <h1 className="product-detail__name">{product.name}</h1>

          <div className="product-detail__price-container">
            <ProductPrice price={product.price} className="product-detail__price" />
            <span className={`status-badge ${isInactive ? 'inactive' : 'active'}`}>
              {isInactive ? 'Tạm ngưng phục vụ' : 'Đang phục vụ'}
            </span>
          </div>

          <div className="product-detail__description">
            <h3>Mô tả sản phẩm</h3>
            <p>{product.description || 'Thức uống thơm ngon với hương vị đặc trưng, chế biến nguyên chất từ những hạt cà phê hảo hạng.'}</p>
          </div>

          {/* Quantity selector */}
          <div className="quantity-selector-container">
            <label className="quantity-label">Số lượng:</label>
            <div className="quantity-selector">
              <button
                type="button"
                onClick={handleDecreaseQuantity}
                disabled={quantity <= 1 || isInactive}
                className="quantity-btn"
              >
                <Minus size={16} />
              </button>
              <span className="quantity-value">{quantity}</span>
              <button
                type="button"
                onClick={handleIncreaseQuantity}
                disabled={quantity >= 99 || isInactive}
                className="quantity-btn"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="product-detail__actions">
            <button
              onClick={handleAddToCart}
              disabled={isInactive}
              className="btn-primary add-to-cart-btn"
            >
              <ShoppingBag size={20} />
              Thêm vào giỏ hàng
            </button>
          </div>

          {addedNotice && (
            <div className="added-notice">
              <CheckCircle size={18} />
              Đã thêm {quantity} x "{product.name}" vào giỏ hàng thành công!
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
