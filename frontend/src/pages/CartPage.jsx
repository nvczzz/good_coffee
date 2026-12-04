import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ArrowLeft, Coffee, ShieldCheck, Ticket, X, Check } from 'lucide-react';
import { useCart } from '../hooks/useCart.js';
import orderService from '../services/orderService.js';
import ProductPrice from '../components/product/ProductPrice';
import { getProductImage } from '../utils/product.js';

// Trang giỏ hàng: hiển thị danh sách món, chỉnh số lượng, áp dụng mã giảm giá và tóm tắt đơn hàng
export default function CartPage() {
  const navigate = useNavigate();
  // Lấy dữ liệu và các hàm thao tác giỏ hàng + khuyến mãi từ CartContext
  const {
    items: cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal: cartTotal,
    discountAmount,
    finalTotal,
    appliedPromo,
    applyPromo,
    removePromo,
    cartCount,
  } = useCart();

  // State quản lý ô nhập mã khuyến mãi và danh sách ưu đãi hiện có
  const [promoInput, setPromoInput] = useState(appliedPromo?.code || '');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoFeedback, setPromoFeedback] = useState(null);
  const [showPromoList, setShowPromoList] = useState(false);
  const [promoCatalog, setPromoCatalog] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  // Kiểm tra và áp dụng mã giảm giá lên giỏ hàng hiện tại
  const handleApplyPromo = async (codeToApply) => {
    const targetCode = (codeToApply ?? promoInput).trim();
    if (!targetCode) {
      setPromoFeedback({ type: 'error', text: 'Vui lòng nhập mã giảm giá.' });
      return;
    }
    setPromoLoading(true);
    setPromoFeedback(null);
    const res = await applyPromo(targetCode);
    setPromoLoading(false);

    if (res.success) {
      setPromoInput(res.data?.code || targetCode.toUpperCase());
      setPromoFeedback({ type: 'success', text: res.message });
      setShowPromoList(false);
    } else {
      setPromoFeedback({ type: 'error', text: res.message });
    }
  };

  // Gỡ bỏ mã giảm giá đang áp dụng
  const handleRemovePromo = () => {
    removePromo();
    setPromoInput('');
    setPromoFeedback(null);
  };

  // Bật/tắt danh sách ưu đãi và tải danh mục mã khuyến mãi lần đầu mở
  const handleTogglePromoList = async () => {
    const nextOpen = !showPromoList;
    setShowPromoList(nextOpen);
    if (nextOpen && promoCatalog.length === 0) {
      setLoadingCatalog(true);
      const res = await orderService.getPromos();
      if (res.success && res.data?.items) {
        setPromoCatalog(res.data.items);
      }
      setLoadingCatalog(false);
    }
  };

  // Hiển thị trạng thái giỏ hàng trống nếu chưa có sản phẩm nào
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty-state">
          <div className="empty-icon-wrap">
            <Coffee size={56} />
          </div>
          <h2>Giỏ hàng của bạn đang trống</h2>
          <p>Hãy khám phá thực đơn cà phê đa dạng và chọn cho mình thức uống yêu thích nhất.</p>
          <Link to="/menu" className="btn-primary-gold">
            <ShoppingBag size={18} />
            <span>Khám Phá Thực Đơn Ngay</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      {/* Page Header */}
      <div className="cart-header-row">
        <div>
          <h1 className="cart-page-title">Giỏ Hàng Của Bạn</h1>
          {/* <p className="cart-page-subtitle">Kiểm tra danh sách thức uống trước khi hoàn tất đặt hàng.</p> */}
        </div>
      </div>

      {/* 2 Column Layout */}
      <div className="cart-layout">
        {/* Cột trái: Danh sách sản phẩm trong giỏ và nút điều chỉnh số lượng */}
        <div className="cart-items-column">
          <div className="cart-items-card">
            <div className="cart-items-header">
              <span>Sản phẩm</span>
              <span>Đơn giá</span>
              <span>Số lượng</span>
              <span>Thành tiền</span>
              <span>Xóa</span>
            </div>

            <div className="cart-items-list">
              {cartItems.map((item) => {
                const itemTotal = (item.product?.price || 0) * item.quantity;

                return (
                  <div key={item.product_id} className="cart-item-row">
                    {/* Image & Title */}
                    <div className="cart-item-main">
                      <img
                        src={getProductImage(item.product)}
                        alt={item.product?.name}
                        className="cart-item-thumb"
                      />
                      <div className="cart-item-info">
                        <span className="cart-item-category">
                          {item.product?.category?.name || 'Cà Phê'}
                        </span>
                        <h3 className="cart-item-name">{item.product?.name}</h3>
                      </div>
                    </div>

                    {/* Unit Price */}
                    <div className="cart-item-price">
                      <ProductPrice price={item.product?.price} />
                    </div>

                    {/* Quantity Controls */}
                    <div className="cart-item-qty">
                      <div className="qty-control-sm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          className="btn-qty-sm"
                          title="Giảm số lượng"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-val-sm">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                          className="btn-qty-sm"
                          title="Tăng số lượng"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Total Price */}
                    <div className="cart-item-subtotal">
                      <ProductPrice price={itemTotal} />
                    </div>

                    {/* Remove Item */}
                    <div className="cart-item-action">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product_id)}
                        className="btn-remove-item"
                        title="Xóa khỏi giỏ"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-card-footer">
              <Link to="/menu" className="btn-continue-shopping">
                <ArrowLeft size={16} />
                <span>Tiếp tục chọn món</span>
              </Link>
              <button type="button" onClick={clearCart} className="btn-clear-cart">
                <span>Xóa toàn bộ giỏ hàng</span>
              </button>
            </div>
          </div>
        </div>

        {/* Cột phải: Ô nhập mã khuyến mãi, danh sách ưu đãi và tổng tiền thanh toán */}
        <div className="cart-summary-column">
          <div className="cart-summary-card">
            <div className="promo-box">
              <h3 className="promo-box-title">Mã khuyến mãi</h3>
              <p className="promo-box-subtitle">
                Nhập mã ưu đãi để nhận giảm giá cho đơn hàng của bạn.
              </p>

              <form
                className="promo-input-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleApplyPromo();
                }}
              >
                <input
                  type="text"
                  className="promo-input"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value.toUpperCase());
                    if (promoFeedback) setPromoFeedback(null);
                  }}
                  placeholder="Nhập mã giảm giá"
                  aria-label="Nhập mã giảm giá"
                />
                <button
                  type="submit"
                  className="btn-apply-promo"
                  disabled={promoLoading}
                >
                  {promoLoading ? 'Đang kiểm...' : 'Áp dụng'}
                </button>
              </form>

              {appliedPromo && (
                <div className="promo-applied-chip">
                  <span className="promo-applied-text">
                    <Check size={14} />
                    {discountAmount > 0 ? (
                      <strong>Áp dụng thành công</strong>
                    ) : (
                      <span>
                        <strong>{appliedPromo.code}</strong> · Chưa đạt tối thiểu{' '}
                        {Number(appliedPromo.min_subtotal || 0).toLocaleString('vi-VN')} đ
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="promo-remove-btn"
                    onClick={handleRemovePromo}
                    aria-label="Bỏ mã giảm giá"
                    title="Bỏ mã giảm giá"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {promoFeedback && promoFeedback.type === 'error' && (
                <p className="promo-feedback promo-feedback--error" role="alert">
                  {promoFeedback.text}
                </p>
              )}

              <button
                type="button"
                className="promo-toggle-btn"
                onClick={handleTogglePromoList}
                aria-expanded={showPromoList}
              >
                <Ticket size={16} />
                <span>Xem các ưu đãi hiện có</span>
              </button>

              {showPromoList && (
                <div className="promo-catalog-list">
                  {loadingCatalog ? (
                    <p className="promo-catalog-empty">Đang tải ưu đãi...</p>
                  ) : promoCatalog.length === 0 ? (
                    <p className="promo-catalog-empty">Hiện chưa có mã khuyến mãi nào.</p>
                  ) : (
                    promoCatalog.map((promo) => {
                      const isCurrent = appliedPromo?.code === promo.code;
                      const isEligible = cartTotal >= Number(promo.min_subtotal || 0);
                      return (
                        <div key={promo.code} className={`promo-catalog-item ${isCurrent ? 'is-active' : ''}`}>
                          <div className="promo-catalog-info">
                            <div className="promo-catalog-code-row">
                              <span className="promo-catalog-code">{promo.code}</span>
                              <span className="promo-catalog-title">{promo.title}</span>
                            </div>
                            <p className="promo-catalog-desc">{promo.description}</p>
                          </div>
                          <button
                            type="button"
                            className="promo-catalog-apply-btn"
                            disabled={promoLoading || isCurrent || !isEligible}
                            onClick={() => handleApplyPromo(promo.code)}
                          >
                            {isCurrent ? 'Đang dùng' : isEligible ? 'Áp dụng' : 'Chưa đủ đk'}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div className="promo-section-divider" />

            <div className="summary-rows">
              <div className="summary-row">
                <span>Tạm tính ({cartCount} sản phẩm)</span>
                <ProductPrice price={cartTotal} />
              </div>
              {discountAmount > 0 && (
                <div className="summary-row summary-row-discount">
                  <span>Giảm giá</span>
                  <span className="summary-discount-val">
                    -{Number(discountAmount).toLocaleString('vi-VN')} đ
                  </span>
                </div>
              )}
              <div className="summary-row">
                <span>Phí phục vụ &amp; Đóng gói</span>
                <span className="free-text">Miễn phí</span>
              </div>
              <div className="summary-row summary-row-total">
                <span>Tổng cộng</span>
                <ProductPrice price={finalTotal} className="summary-total-price" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-checkout-primary"
            >
              <span>Tiến Hành Thanh Toán</span>
              <ArrowRight size={18} />
            </button>

            {/* <div className="summary-guarantee">
              <ShieldCheck size={16} />
              <span>Phục vụ tươi nóng tại bàn hoặc mang đi</span>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
