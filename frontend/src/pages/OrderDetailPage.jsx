import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Package, Clock, Phone, MapPin, MessageSquare, ArrowLeft, AlertCircle, User, RefreshCw, XCircle, ShoppingBag
} from 'lucide-react';
import orderService from '../services/orderService.js';
import ProductPrice from '../components/product/ProductPrice.jsx';
import OrderStatusTimeline from '../components/order/OrderStatusTimeline.jsx';
import PaymentCard from '../components/payment/PaymentCard.jsx';
import { ORDER_STATUS_META as STATUS_META } from '../utils/orderStatus.js';

// Trang chi tiết đơn hàng: hiển thị tiến trình trạng thái, thông tin giao, thanh toán và tự động cập nhật (polling)
export default function OrderDetailPage() {
  const { id } = useParams();
  // State chi tiết đơn hàng, trạng thái tải/làm mới, thông báo và ref bộ đếm polling
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const timerRef = useRef(null);

  // Tải chi tiết đơn hàng (hỗ trợ chế độ im lặng khi polling hoặc làm mới)
  const fetchOrder = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    setError(null);
    try {
      const res = await orderService.getOrder(id);
      if (res.success && res.data) {
        setOrder(res.data);
      } else {
        setError(res.error?.message || 'Không tìm thấy thông tin đơn hàng.');
      }
    } catch (err) {
      setError('Lỗi kết nối khi tải đơn hàng.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Tải đơn hàng khi ID thay đổi và dọn dẹp timer khi unmount
  useEffect(() => {
    fetchOrder();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id]);

  // Tự động polling mỗi 10 giây nếu đơn hàng đang ở trạng thái xử lý
  useEffect(() => {
    if (order && ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(order.status)) {
      timerRef.current = setInterval(() => {
        fetchOrder(true);
      }, 10000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [order?.status]);

  // Xác nhận và gọi API hủy đơn hàng (chỉ khả dụng khi đang PENDING/CONFIRMED)
  const handleCancelOrder = async () => {
    if (!order) return;
    if (!window.confirm(`Bạn có chắc chắn muốn hủy Đơn hàng #${order.id} không?`)) return;

    setCancelling(true);
    setActionMsg(null);
    try {
      const res = await orderService.cancelOrder(order.id);
      if (res.success) {
        setActionMsg({ type: 'success', text: 'Đã hủy đơn hàng thành công.' });
        await fetchOrder(true);
      } else {
        setActionMsg({ type: 'error', text: res.error?.message || 'Không thể hủy đơn hàng.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Lỗi mạng khi hủy đơn hàng.' });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="order-detail-loading">
        <div className="spinner" />
        <p>Đang tải đơn hàng #{id}...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-detail-error">
        <AlertCircle size={48} className="error-icon" />
        <h2>Không tìm thấy đơn hàng</h2>
        <p>{error || 'Đơn hàng không tồn tại hoặc bạn không có quyền truy cập.'}</p>
        <Link to="/orders" className="btn-primary">Quay lại lịch sử đơn hàng</Link>
      </div>
    );
  }

  const meta = STATUS_META[order.status] || STATUS_META.PENDING;
  const StatusIcon = meta.Icon;
  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

  return (
    <div className="order-detail-page">
      <div className="order-detail-top-nav">
        <Link to="/orders" className="btn-link order-detail-back">
          <ArrowLeft size={16} /> Lịch sử đơn hàng
        </Link>

        <button
          className="btn-secondary btn-sm refresh-btn"
          onClick={() => fetchOrder(true)}
          disabled={refreshing}
        >
          <RefreshCw size={14} className={refreshing ? 'spin-icon' : ''} />
          {refreshing ? 'Đang cập nhật...' : 'Làm mới'}
        </button>
      </div>

      {actionMsg && (
        <div className={`order-action-alert alert-${actionMsg.type}`}>
          {actionMsg.text}
        </div>
      )}

      <div className="order-detail-header">
        <h1 className="order-detail-title">
          <Package size={26} /> Đơn hàng #{order.id}
        </h1>
        <span className={`status-badge ${meta.color}`}>
          <StatusIcon size={13} />
          <span>{meta.label}</span>
        </span>
      </div>

      {/* Thanh tiến trình trực quan theo từng trạng thái đơn hàng */}
      <div className="order-detail-timeline-wrapper">
        <OrderStatusTimeline status={order.status} updatedAt={order.updated_at} />
      </div>

      <div className="order-detail-grid">
        {/* Delivery Info */}
        <div className="order-detail-card">
          <h2 className="card-title"><User size={18} /> Thông tin nhận hàng</h2>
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
            <span className="order-info-label"><Clock size={14} /> Đặt lúc:</span>
            <span className="order-info-value">
              {new Date(order.created_at).toLocaleString('vi-VN')}
            </span>
          </div>
        </div>

        {/* Thẻ thanh toán hiển thị trạng thái và thao tác thanh toán */}
        <div className="order-detail-card">
          <PaymentCard orderId={order.id} onPaymentUpdate={() => fetchOrder(true)} />
        </div>

        {/* Items */}
        <div className="order-detail-card full-width-card">
          <h2 className="card-title"><ShoppingBag size={18} /> Sản phẩm đã đặt</h2>
          <ul className="order-detail-items">
            {order.items?.map((item) => (
              <li key={item.id} className="order-detail-item">
                <div className="order-detail-item-main">
                  <span className="order-detail-item-name">{item.product_name}</span>
                  <span className="order-detail-item-qty">× {item.quantity}</span>
                </div>
                <div className="order-detail-item-pricing">
                  {/* <span className="unit-price">{Number(item.unit_price).toLocaleString('vi-VN')}đ/sp</span> */}
                  <ProductPrice price={item.subtotal} />
                </div>
              </li>
            ))}
          </ul>
          {Number(order.discount || 0) > 0 && (
            <div className="order-detail-subtotal-row">
              <span>Giảm giá:</span>
              <span className="summary-discount-val">
                -{Number(order.discount).toLocaleString('vi-VN')} đ
              </span>
            </div>
          )}
          <div className="order-detail-total">
            <span>Tổng cộng:</span>
            <ProductPrice price={order.total_amount} className="order-detail-total-price" />
          </div>
        </div>
      </div>

      <div className="order-detail-actions-row">
        {canCancel && (
          <button
            className="btn-danger btn-ghost-danger"
            onClick={handleCancelOrder}
            disabled={cancelling}
          >
            <XCircle size={16} /> {cancelling ? 'Đang hủy...' : 'Hủy đơn hàng này'}
          </button>
        )}
        {/* <Link to="/menu" className="btn-secondary">Đặt thêm đồ uống</Link> */}
      </div>
    </div>
  );
}
