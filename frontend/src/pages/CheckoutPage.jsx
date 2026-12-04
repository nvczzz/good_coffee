import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, CheckCircle, User, Phone, MapPin, MessageSquare, AlertCircle, CreditCard, Landmark, Truck } from 'lucide-react';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import orderService from '../services/orderService.js';
import paymentService from '../services/paymentService.js';
import ProductPrice from '../components/product/ProductPrice';

// Trang thanh toán: thu thập thông tin giao hàng, chọn phương thức thanh toán và tạo đơn hàng
export default function CheckoutPage() {
  const { items, subtotal, discountAmount, finalTotal, appliedPromo, cartCount, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // State form thông tin người nhận, phương thức thanh toán và lỗi validate
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_phone: '',
    customer_address: '',
    note: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Chặn người dùng chưa đăng nhập truy cập trang thanh toán
  if (!isAuthenticated) {
    return (
      <div className="checkout-auth-wall">
        <AlertCircle size={48} className="error-icon" />
        <h2>Vui lòng đăng nhập để tiếp tục</h2>
        <p>Bạn cần đăng nhập để đặt hàng.</p>
        <Link to="/login" className="btn-primary">Đăng nhập ngay</Link>
      </div>
    );
  }

  // Chuyển hướng về thực đơn nếu giỏ hàng đang trống
  if (cartCount === 0) {
    return (
      <div className="checkout-empty">
        <ShoppingBag size={48} className="empty-cart-icon" />
        <h2>Giỏ hàng của bạn đang trống</h2>
        <Link to="/menu" className="btn-primary">Quay lại thực đơn</Link>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // Kiểm tra hợp lệ các trường thông tin giao hàng bắt buộc
  const validate = () => {
    const newErrors = {};
    if (!form.customer_name.trim()) newErrors.customer_name = 'Vui lòng nhập họ và tên.';
    if (!form.customer_phone.trim() || form.customer_phone.trim().length < 8)
      newErrors.customer_phone = 'Vui lòng nhập số điện thoại hợp lệ.';
    if (!form.customer_address.trim()) newErrors.customer_address = 'Vui lòng nhập địa chỉ giao hàng.';
    return newErrors;
  };

  // Xử lý đặt hàng: tạo đơn hàng, khởi tạo bản ghi thanh toán, xóa giỏ và chuyển trang xác nhận
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);

    try {
      // 1. Create Order
      const res = await orderService.createOrder({
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        customer_address: form.customer_address.trim(),
        note: form.note.trim(),
        promo_code: discountAmount > 0 && appliedPromo?.code ? appliedPromo.code : '',
      });

      if (res.success && res.data) {
        const orderId = res.data.id;

        // 2. Initialize Payment record
        let paymentId = null;
        try {
          const payRes = await paymentService.createPayment({
            order_id: orderId,
            method: paymentMethod,
          });
          if (payRes.success && payRes.data) {
            paymentId = payRes.data.id;
          }
        } catch (payErr) {
          console.warn('Payment init warning:', payErr);
        }

        // 3. Clear cart
        await clearCart();

        // 4. Redirect to order confirmation with payment query param if applicable
        if (paymentId) {
          navigate(`/order/${orderId}/success?payment_id=${paymentId}`);
        } else {
          navigate(`/order/${orderId}/success`);
        }
      } else {
        setApiError(res.error?.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
      }
    } catch (err) {
      setApiError('Lỗi kết nối mạng. Vui lòng kiểm tra lại kết nối và thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <Link to="/cart" className="btn-link checkout-back-link">
          <ArrowLeft size={16} /> Quay lại Giỏ hàng
        </Link>
        <h1 className="checkout-title">Xác nhận đặt hàng</h1>
      </div>

      <div className="checkout-grid">
        {/* Cột trái: Form thông tin nhận hàng và chọn phương thức thanh toán */}
        <div className="checkout-form-section">
          <h2 className="section-title">
            <User size={20} /> Thông tin nhận hàng
          </h2>

          <form onSubmit={handleSubmit} noValidate>
            {/* Customer Name */}
            <div className="form-group">
              <label htmlFor="customer_name" className="form-label">
                Họ và tên <span className="required-mark">*</span>
              </label>
              <input
                type="text"
                id="customer_name"
                name="customer_name"
                value={form.customer_name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                className={`form-input ${errors.customer_name ? 'input-error' : ''}`}
                autoComplete="name"
              />
              {errors.customer_name && <span className="form-error-msg">{errors.customer_name}</span>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label htmlFor="customer_phone" className="form-label">
                <Phone size={16} /> Số điện thoại <span className="required-mark">*</span>
              </label>
              <input
                type="tel"
                id="customer_phone"
                name="customer_phone"
                value={form.customer_phone}
                onChange={handleChange}
                placeholder="0912 345 678"
                className={`form-input ${errors.customer_phone ? 'input-error' : ''}`}
                autoComplete="tel"
              />
              {errors.customer_phone && <span className="form-error-msg">{errors.customer_phone}</span>}
            </div>

            {/* Address */}
            <div className="form-group">
              <label htmlFor="customer_address" className="form-label">
                <MapPin size={16} /> Địa chỉ giao hàng <span className="required-mark">*</span>
              </label>
              <textarea
                id="customer_address"
                name="customer_address"
                value={form.customer_address}
                onChange={handleChange}
                placeholder="123 Đường Nguyễn Trãi, Phường 3, Quận 5, TP.HCM"
                className={`form-input form-textarea ${errors.customer_address ? 'input-error' : ''}`}
                rows={3}
              />
              {errors.customer_address && <span className="form-error-msg">{errors.customer_address}</span>}
            </div>

            {/* Note */}
            <div className="form-group">
              <label htmlFor="note" className="form-label">
                <MessageSquare size={16} /> Ghi chú cho quán (không bắt buộc)
              </label>
              <textarea
                id="note"
                name="note"
                value={form.note}
                onChange={handleChange}
                placeholder="Ví dụ: Ít đá, ít ngọt, giao trước 11h..."
                className="form-input form-textarea"
                rows={2}
              />
            </div>

            {/* Payment Method Selector */}
            <div className="form-group payment-method-selector-group">
              <label className="form-label">
                <CreditCard size={18} /> Phương thức thanh toán <span className="required-mark">*</span>
              </label>

              <div className="payment-options-grid">
                {/* Option 1: COD */}
                <label className={`payment-option-card ${paymentMethod === 'COD' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                  />
                  <div className="payment-option-icon">
                    <Truck size={22} />
                  </div>
                  <div className="payment-option-content">
                    <span className="payment-option-title">Tiền mặt (COD)</span>
                    <span className="payment-option-desc">Thanh toán bằng tiền mặt khi nhận hàng</span>
                  </div>
                </label>

                {/* Option 2: BANK_TRANSFER */}
                <label className={`payment-option-card ${paymentMethod === 'BANK_TRANSFER' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="BANK_TRANSFER"
                    checked={paymentMethod === 'BANK_TRANSFER'}
                    onChange={() => setPaymentMethod('BANK_TRANSFER')}
                  />
                  <div className="payment-option-icon">
                    <Landmark size={22} />
                  </div>
                  <div className="payment-option-content">
                    <span className="payment-option-title">Chuyển khoản Ngân hàng</span>
                    <span className="payment-option-desc">Quét mã QR VietQR / Chuyển khoản trực tiếp</span>
                  </div>
                </label>

                {/* Option 3: ONLINE */}
                <label className={`payment-option-card ${paymentMethod === 'ONLINE' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="ONLINE"
                    checked={paymentMethod === 'ONLINE'}
                    onChange={() => setPaymentMethod('ONLINE')}
                  />
                  <div className="payment-option-icon">
                    <CreditCard size={22} />
                  </div>
                  <div className="payment-option-content">
                    <span className="payment-option-title">Thanh toán Trực tuyến</span>
                    <span className="payment-option-desc">Cổng thanh toán Thẻ / Ví điện tử (Mock Gateway)</span>
                  </div>
                </label>
              </div>
            </div>

            {apiError && (
              <div className="checkout-api-error">
                <AlertCircle size={18} />
                {apiError}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary checkout-submit-btn"
              disabled={submitting}
            >
              {submitting ? (
                <><span className="checkout-spinner" /> Đang xử lý...</>
              ) : (
                <><CheckCircle size={20} /> Đặt hàng & Thanh toán</>
              )}
            </button>
          </form>
        </div>

        {/* Cột phải: Tóm tắt danh sách món và tổng tiền đơn hàng */}
        <div className="checkout-summary-section">
          <h2 className="section-title">
            <ShoppingBag size={20} /> Đơn hàng của bạn
          </h2>

          <div className="checkout-items-list">
            {items.map((item) => (
              <div key={item.id || item.product_id} className="checkout-item-row">
                <div className="checkout-item-info">
                  <span className="checkout-item-name">{item.product?.name}</span>
                  <span className="checkout-item-qty">× {item.quantity}</span>
                </div>
                <ProductPrice price={item.subtotal} />
              </div>
            ))}
          </div>

          <div className="checkout-total-section">
            <div className="checkout-total-row">
              <span>Tạm tính:</span>
              <ProductPrice price={subtotal} />
            </div>
            {discountAmount > 0 && (
              <div className="checkout-total-row">
                <span>Giảm giá ({appliedPromo?.code}):</span>
                <span className="summary-discount-val">
                  -{Number(discountAmount).toLocaleString('vi-VN')} đ
                </span>
              </div>
            )}
            <div className="checkout-total-row">
              <span>Phí giao hàng:</span>
              <span className="free-badge">Miễn phí</span>
            </div>
            <div className="checkout-total-divider" />
            <div className="checkout-total-row checkout-total-final">
              <span>Tổng cộng:</span>
              <ProductPrice price={finalTotal} className="checkout-final-price" />
            </div>
          </div>

          {/* <p className="checkout-price-note">
            * Số tiền chính thức được Backend xác nhận trực tiếp từ Database.
          </p> */}
        </div>
      </div>
    </div>
  );
}
