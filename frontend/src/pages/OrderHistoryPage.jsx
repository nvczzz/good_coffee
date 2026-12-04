import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package, ShoppingBag, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import orderService from '../services/orderService.js';
import OrderCard from '../components/order/OrderCard.jsx';

// Trang lịch sử đơn hàng của người dùng: lọc theo trạng thái và hủy đơn đang chờ
export default function OrderHistoryPage() {
  const { isAuthenticated } = useAuth();
  // State danh sách đơn hàng, tab trạng thái đang chọn và thông báo thao tác
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL');
  const [actionMsg, setActionMsg] = useState(null);

  // Gọi API lấy danh sách đơn hàng của tài khoản hiện tại
  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await orderService.getMyOrders();
      if (res.success && Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        setError(res.error?.message || 'Không thể tải danh sách đơn hàng.');
      }
    } catch (err) {
      setError('Lỗi kết nối mạng khi tải đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  // Tải danh sách đơn hàng khi người dùng đã đăng nhập
  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  // Xử lý hủy đơn hàng và tải lại danh sách mới nhất
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(`Bạn có chắc chắn muốn hủy Đơn hàng #${orderId} không?`)) return;
    setActionMsg(null);
    try {
      const res = await orderService.cancelOrder(orderId);
      if (res.success) {
        setActionMsg({ type: 'success', text: `Đã hủy thành công Đơn hàng #${orderId}.` });
        await fetchOrders();
      } else {
        setActionMsg({ type: 'error', text: res.error?.message || 'Không thể hủy đơn hàng.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Lỗi mạng khi hủy đơn hàng.' });
    }
  };

  // Lọc danh sách đơn hàng theo tab trạng thái đang chọn
  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'PROCESSING') return ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(order.status);
    if (activeTab === 'COMPLETED') return order.status === 'COMPLETED';
    if (activeTab === 'CANCELLED') return order.status === 'CANCELLED';
    return true;
  });

  return (
    <div className="account-subpage-container">
      {/* Breadcrumb Navigation */}
      <nav className="account-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">Trang chủ</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item">Tài khoản</span>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item active">Đơn hàng</span>
      </nav>

      {/* Header Title Block */}
      <div className="account-subpage-header-flex">
        <div>
          <h1 className="account-subpage-title">Đơn hàng của tôi</h1>
          <p className="account-subpage-subtitle">Theo dõi và quản lý các đơn hàng cà phê của bạn tại GOOD COFFEE.</p>
        </div>

        <button
          type="button"
          className="btn-secondary btn-sm refresh-orders-btn"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
          <span>Làm mới</span>
        </button>
      </div>

      {actionMsg && (
        <div className={`status-feedback-banner feedback-${actionMsg.type}`}>
          <div className="feedback-content">
            <AlertCircle size={18} />
            <p className="feedback-message">{actionMsg.text}</p>
          </div>
        </div>
      )}

      {/* Các tab lọc đơn hàng theo trạng thái */}
      <div className="order-history-tabs">
        <button
          type="button"
          className={`history-tab ${activeTab === 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveTab('ALL')}
        >
          Tất cả ({orders.length})
        </button>
        <button
          type="button"
          className={`history-tab ${activeTab === 'PROCESSING' ? 'active' : ''}`}
          onClick={() => setActiveTab('PROCESSING')}
        >
          Đang xử lý ({orders.filter((o) => ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(o.status)).length})
        </button>
        <button
          type="button"
          className={`history-tab ${activeTab === 'COMPLETED' ? 'active' : ''}`}
          onClick={() => setActiveTab('COMPLETED')}
        >
          Hoàn thành ({orders.filter((o) => o.status === 'COMPLETED').length})
        </button>
        <button
          type="button"
          className={`history-tab ${activeTab === 'CANCELLED' ? 'active' : ''}`}
          onClick={() => setActiveTab('CANCELLED')}
        >
          Đã hủy ({orders.filter((o) => o.status === 'CANCELLED').length})
        </button>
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
        <div className="account-error-box">
          <AlertCircle size={36} className="error-icon" />
          <p>{error}</p>
          <button type="button" className="btn-accent btn-sm" onClick={fetchOrders}>
            Thử lại
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="account-empty-box">
          <div className="empty-state-icon">
            <ShoppingBag size={38} />
          </div>
          <h3 className="empty-state-title">
            {activeTab === 'ALL' ? 'Bạn chưa có đơn hàng nào' : 'Không có đơn hàng ở trạng thái này'}
          </h3>
          <p className="empty-state-desc">Hãy thưởng thức các hương vị cà phê tuyệt hảo từ thực đơn của GOOD COFFEE.</p>
          <Link to="/menu" className="btn-accent btn-md">
            Khám phá thực đơn
          </Link>
        </div>
      ) : (
        <div className="order-history-list">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onCancelOrder={handleCancelOrder}
            />
          ))}
        </div>
      )}
    </div>
  );
}
