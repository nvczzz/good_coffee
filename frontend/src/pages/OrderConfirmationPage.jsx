import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, Clock, Phone, MapPin, MessageSquare, ArrowRight, AlertCircle, Coffee } from 'lucide-react';
import orderService from '../services/orderService.js';
import ProductPrice from '../components/product/ProductPrice.jsx';
import PaymentCard from '../components/payment/PaymentCard.jsx';

const STATUS_META = {
  PENDING:    { label: 'Đã đặt hàng',   color: 'status-pending',    step: 1 },
  CONFIRMED:  { label: 'Đã xác nhận',   color: 'status-confirmed',  step: 2 },
  PREPARING:  { label: 'Đang chuẩn bị', color: 'status-preparing',  step: 3 },
  READY:      { label: 'Sẵn sàng lấy',  color: 'status-ready',      step: 4 },
  COMPLETED:  { label: 'Hoàn thành',    color: 'status-completed',  step: 5 },
  CANCELLED:  { label: 'Đã huỷ',        color: 'status-cancelled',  step: 0 },
};

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrder = async () => {
    setLoading(true);
    const res = await orderService.getOrder(id);
    if (res.success && res.data) {
      setOrder(res.data);
    } else {
      setError(res.error?.message || 'Không thể tải thông tin đơn hàng.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="order-confirm-loading" style={{ textAlign: 'center', padding: '5rem' }}>
        <div className="spinner" />
        <p>Đang tải thông tin đơn hàng GOOD COFFEE...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-confirm-error" style={{ textAlign: 'center', padding: '5rem' }}>
        <AlertCircle size={48} className="error-icon" />
        <h2>Không tìm thấy đơn hàng</h2>
        <p>{error}</p>
        <Link to="/orders" className="btn-primary-gold" style={{ marginTop: '1rem', display: 'inline-flex' }}>Xem tất cả đơn hàng</Link>
      </div>
    );
  }

  const statusMeta = STATUS_META[order.status] || STATUS_META.PENDING;
  const currentStep = statusMeta.step;

  return (
    <div className="order-confirm-page">
      {/* Success Banner */}
      <div className="order-confirm-banner">
        <div className="order-confirm-icon-wrap">
          <CheckCircle size={56} className="order-confirm-checkmark" />
        </div>
        <h1 className="order-confirm-title">Đặt hàng thành công!</h1>
        <p className="order-confirm-subtitle">
          Cảm ơn bạn đã thưởng thức cà phê tại GOOD COFFEE.
        </p>

        {/* Order Code formatted as #GC123456 */}
        <div className="order-confirm-id">
          Mã đơn hàng: <strong>#GC{String(order.id).padStart(6, '0')}</strong>
        </div>

        {/* Status Timeline Steps */}
        <div className="order-status-timeline">
          {[
            { label: 'Đã đặt', step: 1 },
            { label: 'Xác nhận', step: 2 },
            { label: 'Đang chuẩn bị', step: 3 },
            { label: 'Sẵn sàng', step: 4 },
            { label: 'Hoàn thành', step: 5 },
          ].map((st, idx, arr) => {
            const isActive = currentStep >= st.step;
            const isCompletedLine = currentStep > st.step;
            return (
              <div key={st.step} className={`confirm-step-item ${isActive ? 'is-active' : ''}`}>
                {idx < arr.length - 1 && (
                  <div className={`confirm-step-connector ${isCompletedLine ? 'is-filled' : ''}`} />
                )}
                <div className="confirm-step-circle">{st.step}</div>
                <span className="confirm-step-label">{st.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="order-confirm-grid">
        {/* Delivery info */}
        <div className="order-confirm-card">
          <h2 className="card-title"><Package size={20} /> Thông tin nhận hàng</h2>
          <div className="order-info-row">
            <span className="order-info-label">Người nhận:</span>
            <span className="order-info-value">{order.customer_name}</span>
          </div>
          <div className="order-info-row">
            <span className="order-info-label"><Phone size={14} /> Điện thoại:</span>
            <span className="order-info-value">{order.customer_phone}</span>
          </div>
          <div className="order-info-row">
            <span className="order-info-label"><MapPin size={14} /> Địa chỉ:</span>
            <span className="order-info-value">{order.customer_address}</span>
          </div>
          {order.note && (
            <div className="order-info-row">
              <span className="order-info-label"><MessageSquare size={14} /> Ghi chú:</span>
              <span className="order-info-value">{order.note}</span>
            </div>
          )}
          <div className="order-info-row">
            <span className="order-info-label"><Clock size={14} /> Thời gian:</span>
            <span className="order-info-value">
              {new Date(order.created_at).toLocaleString('vi-VN')}
            </span>
          </div>
        </div>

        {/* Payment details component */}
        <div className="order-confirm-card">
          <PaymentCard orderId={order.id} onPaymentUpdate={fetchOrder} />
        </div>

        {/* Items */}
        <div className="order-confirm-card full-width-card">
          <h2 className="card-title"><Coffee size={20} /> Thức uống đã đặt</h2>
          <ul className="order-confirm-items">
            {order.items?.map((item) => (
              <li key={item.id} className="order-confirm-item">
                <div className="order-confirm-item-info">
                  <span className="order-confirm-item-name">{item.product_name}</span>
                  <span className="order-confirm-item-qty">× {item.quantity}</span>
                </div>
                <div className="order-confirm-item-price">
                  <ProductPrice price={item.subtotal} />
                </div>
              </li>
            ))}
          </ul>

          <div className="order-confirm-total">
            <span>Tổng cộng:</span>
            <ProductPrice price={order.total_amount} className="order-confirm-total-price" />
          </div>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="order-confirm-actions">
        <Link to={`/orders/${order.id}`} className="btn-hero-secondary">
          Theo dõi đơn hàng →
        </Link>
        <Link to="/menu" className="btn-hero-primary">
          Tiếp tục mua hàng
        </Link>
      </div>
    </div>
  );
}
