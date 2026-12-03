import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, Coffee, RefreshCw, AlertCircle } from 'lucide-react';
import orderService from '../../services/orderService.js';
import ProductPrice from '../product/ProductPrice.jsx';

const STATUS_MAP = {
  PENDING:    { label: 'Chờ xác nhận',  className: 'status-pending',    icon: '🕐' },
  CONFIRMED:  { label: 'Đã xác nhận',   className: 'status-confirmed',  icon: '✅' },
  PREPARING:  { label: 'Đang pha chế',  className: 'status-preparing',  icon: '☕' },
  READY:      { label: 'Sẵn sàng lấy',  className: 'status-ready',      icon: '🛎️' },
  COMPLETED:  { label: 'Hoàn thành',    className: 'status-completed',  icon: '🎉' },
  CANCELLED:  { label: 'Đã hủy',        className: 'status-cancelled',  icon: '❌' },
};

export default function RecentOrdersWidget() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecentOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await orderService.getMyOrders();
      if (res.success && Array.isArray(res.data)) {
        // Sort descending by creation time & take top 4 orders
        const sorted = [...res.data].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setOrders(sorted.slice(0, 4));
      } else {
        setError(res.error?.message || 'Không thể tải danh sách đơn hàng.');
      }
    } catch (err) {
      setError('Lỗi kết nối mạng khi tải đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentOrders();
  }, []);

  return (
    <section className="profile-section-card" id="recent-orders">
      <div className="section-card-header">
        <div className="header-title-group">
          <div className="section-icon-badge">
            <Package size={18} />
          </div>
          <div>
            <h2 className="section-title">Đơn hàng gần đây</h2>
            <p className="section-subtitle">Theo dõi trạng thái các đơn hàng gần nhất của bạn</p>
          </div>
        </div>

        {orders.length > 0 && !loading && (
          <Link to="/orders" className="btn-secondary btn-sm">
            <span>Tất cả đơn hàng</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      {loading ? (
        <div className="orders-skeleton-list">
          {[1, 2, 3].map((n) => (
            <div key={n} className="order-skeleton-card">
              <div className="skeleton-bar skeleton-title" />
              <div className="skeleton-bar skeleton-subtitle" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="orders-error-box">
          <AlertCircle size={20} className="error-icon" />
          <p>{error}</p>
          <button type="button" className="btn-secondary btn-sm" onClick={fetchRecentOrders}>
            <RefreshCw size={14} /> Thử lại
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">
            <Coffee size={36} />
          </div>
          <h3 className="empty-state-title">Bạn chưa có đơn hàng nào</h3>
          <p className="empty-state-desc">Hãy thưởng thức các hương vị cà phê tuyệt hảo tại GOOD COFFEE.</p>
          <Link to="/menu" className="btn-accent btn-md">
            Khám phá thực đơn <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="recent-orders-grid">
          {orders.map((order) => {
            const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.PENDING;
            const orderCode = `#GC${String(order.id).padStart(6, '0')}`;
            const formattedDate = new Date(order.created_at).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            });

            return (
              <div key={order.id} className="recent-order-item-card">
                <div className="order-card-top">
                  <div>
                    <span className="order-code">{orderCode}</span>
                    <span className="order-date-text">{formattedDate}</span>
                  </div>
                  <span className={`status-pill ${statusInfo.className}`}>
                    <span className="status-emoji">{statusInfo.icon}</span> {statusInfo.label}
                  </span>
                </div>

                {order.items && order.items.length > 0 && (
                  <p className="order-summary-items">
                    {order.items.map((i) => i.product_name).slice(0, 2).join(', ')}
                    {order.items.length > 2 ? ` ... (+${order.items.length - 2})` : ''}
                  </p>
                )}

                <div className="order-card-bottom">
                  <div>
                    <span className="total-title">Tổng tiền:</span>
                    <ProductPrice price={order.total_amount} className="order-total-price" />
                  </div>

                  <Link to={`/orders/${order.id}`} className="btn-ghost btn-sm btn-link-arrow">
                    Xem đơn hàng <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
