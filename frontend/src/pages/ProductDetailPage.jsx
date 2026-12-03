import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Plus, Minus, CheckCircle, AlertCircle, Shield, Award, Sparkles, Star } from 'lucide-react';
import productService from '../services/productService';
import ProductPrice from '../components/product/ProductPrice';
import ProductCard from '../components/product/ProductCard';
import ProductReviewsSection from '../components/product/ProductReviewsSection';
import Loading from '../components/common/Loading';
import ErrorState from '../components/common/ErrorState';
import { useCart } from '../hooks/useCart.js';

const SUGAR_OPTIONS = ['Ít', 'Vừa', 'Nhiều'];
const ICE_OPTIONS = ['Ít', 'Vừa', 'Nhiều'];

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('M');
  const [sugarLevel, setSugarLevel] = useState('Vừa');
  const [iceLevel, setIceLevel] = useState('Vừa');
  const [activeTab, setActiveTab] = useState('info');
  const [imageError, setImageError] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [is404, setIs404] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [reviewSummary, setReviewSummary] = useState({ total_reviews: 0, average_rating: 0 });

  const handleReviewSummaryChange = useCallback((nextSummary) => {
    if (nextSummary) {
      setReviewSummary(nextSummary);
    }
  }, []);

  // Fetch product detail & related items
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      setIs404(false);

      const res = await productService.getProductById(id);

      if (res.success && res.data) {
        setProduct(res.data);

        // Fetch related products from same category or general active products
        try {
          const relRes = await productService.getProducts({
            limit: 4,
            category_id: res.data.category_id || '',
            status: 'ACTIVE'
          });
          if (relRes.success && relRes.data?.items) {
            setRelatedProducts(relRes.data.items.filter(p => String(p.id) !== String(id)).slice(0, 4));
          }
        } catch (rErr) {
          console.warn('Related products load error:', rErr);
        }
      } else {
        if (res.error?.code === 'NOT_FOUND' || res.error?.code === 'HTTP_404') {
          setIs404(true);
        } else {
          setError(res.error?.message || 'Không thể tải thông tin sản phẩm.');
        }
      }
      setLoading(false);
    }

    loadData();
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
    return <Loading message="Đang tải chi tiết sản phẩm GOOD COFFEE..." />;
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

  const defaultImages = {
    den: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
    sua: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1000&q=80',
    espresso: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1000&q=80',
    muoi: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=1000&q=80',
    default: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
  };

  const getHeroImg = () => {
    if (product.image_url && !imageError) return product.image_url;
    const name = (product.name || '').toLowerCase();
    if (name.includes('muối')) return defaultImages.muoi;
    if (name.includes('sữa')) return defaultImages.sua;
    if (name.includes('đen')) return defaultImages.den;
    if (name.includes('espresso') || name.includes('latte')) return defaultImages.espresso;
    return defaultImages.default;
  };

  const totalReviews = reviewSummary.total_reviews || 0;
  const ratingValue = totalReviews > 0 ? Number(reviewSummary.average_rating || 0).toFixed(1) : '0.0';

  return (
    <div className="product-detail-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/" className="breadcrumb-link">Trang chủ</Link>
        <span className="breadcrumb-separator">/</span>
        <Link to="/menu" className="breadcrumb-link">Thực đơn</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{product.name}</span>
      </div>

      {/* Main 2-Column Product Detail Layout */}
      <div className="product-detail-layout">
        {/* Left Column: Product Image & Gallery */}
        <div className="product-detail-image-column">
          <div className="product-detail-image-wrapper">
            <img
              src={getHeroImg()}
              alt={product.name}
              className="product-detail-image"
              onError={() => setImageError(true)}
            />
            <div className="product-image-glow" />
            <div className="product-image-badge">
              <Sparkles size={14} />
              <span>FRESH BREW</span>
            </div>
          </div>
        </div>

        {/* Right Column: Product Information & Purchase Options */}
        <div className="product-detail-info-column">
          <div className="product-detail-header-group">
            <span className="product-detail-category">{categoryName}</span>
            <h1 className="product-detail-title">{product.name}</h1>
            
            {/* Rating Stars */}
            <div className="rating-favorite-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="product-rating-box" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#E3A94F', fontSize: 'var(--font-size-label)' }}>
                <Star size={16} fill={totalReviews > 0 ? 'currentColor' : 'none'} />
                <strong>{ratingValue}</strong>
                <span className="text-muted">
                  ({totalReviews > 0 ? `${totalReviews} đánh giá` : 'Chưa có đánh giá'})
                </span>
              </div>
            </div>

            {/* <div className="product-detail-price-row">
              <ProductPrice price={product.price} className="product-detail-price" />
              <span className={`status-pill ${isInactive ? 'status-pill-inactive' : 'status-pill-active'}`}>
                {isInactive ? 'Tạm ngưng phục vụ' : 'Đang phục vụ'}
              </span>
            </div> */}
          </div>

          <p className="product-detail-description">
            {product.description || 'Thức uống được pha chế thủ công tỉ mỉ từng giọt, hòa quyện giữa hương vị hạt cà phê chất lượng nhất và công thức độc quyền.'}
          </p>

          {/* Size Selection */}
          <div className="product-option-group">
            <label className="option-label">Chọn Size:</label>
            <div className="size-selector-group" role="radiogroup" aria-label="Chọn Size">
              {['S', 'M', 'L'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  role="radio"
                  aria-checked={selectedSize === sz}
                  className={`size-btn ${selectedSize === sz ? 'selected' : ''}`}
                  onClick={() => setSelectedSize(sz)}
                >
                  <span className="size-name">Size {sz}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sugar & Ice Customization */}
          {[
            { label: 'Mức đường:', ariaLabel: 'Chọn mức đường', options: SUGAR_OPTIONS, value: sugarLevel, onChange: setSugarLevel },
            { label: 'Lượng đá:', ariaLabel: 'Chọn lượng đá', options: ICE_OPTIONS, value: iceLevel, onChange: setIceLevel },
          ].map((group) => (
            <div key={group.label} className="product-option-group">
              <label className="option-label">{group.label}</label>
              <div className="size-selector-group" role="radiogroup" aria-label={group.ariaLabel}>
                {group.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={group.value === opt}
                    className={`size-btn option-choice-btn ${group.value === opt ? 'selected' : ''}`}
                    onClick={() => group.onChange(opt)}
                  >
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quantity Selector */}
          <div className="product-option-group">
            <label className="option-label">Số lượng:</label>
            <div className="qty-control-group-lg">
              <button
                type="button"
                onClick={handleDecreaseQuantity}
                disabled={quantity <= 1 || isInactive}
                className="btn-qty-lg"
              >
                <Minus size={18} />
              </button>
              <span className="qty-value-lg">{quantity}</span>
              <button
                type="button"
                onClick={handleIncreaseQuantity}
                disabled={quantity >= 99 || isInactive}
                className="btn-qty-lg"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Action CTA Button */}
          <div className="product-detail-actions">
            <button
              onClick={handleAddToCart}
              disabled={isInactive}
              className="btn-add-to-cart-lg"
            >
              <ShoppingBag size={22} />
              <span>Thêm Vào Giỏ Hàng</span>
            </button>
          </div>

          {addedNotice && (
            <div className="added-notice-banner added-notice-banner--cart" role="status">
              <div className="added-notice-icon">
                <CheckCircle size={18} />
              </div>
              <div className="added-notice-body">
                <strong className="added-notice-title">Thêm vào giỏ thành công</strong>
              </div>
              <Link to="/cart" className="added-notice-link">
                Xem giỏ hàng
              </Link>
            </div>
          )}

          {/* Value Props Ribbon */}
          {/* <div className="product-guarantee-ribbon">
            <div className="guarantee-item">
              <Shield size={16} />
              <span>100% Cà phê nguyên chất</span>
            </div>
            <div className="guarantee-item">
              <Award size={16} />
              <span>Pha chế tươi mới tại bàn</span>
            </div>
          </div> */}
        </div>
      </div>

      {/* Information Tabs */}
      <div className="product-detail-extra-info">
        <div className="detail-tabs-header" style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '0.75rem' }}>
          {[
            { key: 'info', label: 'Thông tin sản phẩm' },
            { key: 'ingredients', label: 'Thành phần' },
            { key: 'serving', label: 'Cách phục vụ' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`detail-tab-btn ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
              style={{
                fontSize: 'var(--font-size-button)',
                fontWeight: 'var(--font-weight-semibold)',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md)',
                color: activeTab === tab.key ? 'var(--color-accent-gold)' : 'var(--color-text-secondary)',
                background: activeTab === tab.key ? 'rgba(227, 169, 79, 0.12)' : 'transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="detail-tab-content" style={{ marginTop: '1.25rem' }}>
          {activeTab === 'info' && (
            <div className="tab-pane">
              <p className="story-text">
                {product.description || 'Thức uống đậm đà với hương vị hạt Robusta & Arabica hảo hạng rang xay theo công thức đặc biệt của GOOD COFFEE.'}
              </p>
            </div>
          )}

          {activeTab === 'ingredients' && (
            <div className="tab-pane">
              <p className="story-text">
                Hạt cà phê chọn lọc nguyên chất 100%, nước tinh khiết, đá tiệt trùng, kem sữa béo mịn.
              </p>
            </div>
          )}

          {activeTab === 'serving' && (
            <div className="tab-pane">
              <p className="story-text">
                Thưởng thức ngay khi vừa pha chế xong để giữ trọn vị đậm đà thơm nồng. Khuyên dùng kèm bánh mì nướng hoặc bánh ngọt.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Standalone Real-time Product Reviews Section */}
      <ProductReviewsSection product={product} onSummaryChange={handleReviewSummaryChange} />

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="related-products-section" style={{ marginTop: '2rem' }}>
          <h3 className="section-title" style={{ marginBottom: '1.5rem' }}>Có Thể Bạn Sẽ Thích</h3>
          <div className="products-grid">
            {relatedProducts.map((relProd) => (
              <ProductCard key={relProd.id} product={relProd} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
