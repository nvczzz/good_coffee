import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ShoppingCart, Search, RefreshCw, AlertCircle, CheckCircle, ChevronLeft, ChevronRight, Eye, X, User
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import ProductPrice from '../../components/product/ProductPrice.jsx';
import OrderStatusTimeline from '../../components/order/OrderStatusTimeline.jsx';
import { ORDER_STATUS_META as STATUS_META } from '../../utils/orderStatus.js';

// Trang quản lý đơn hàng: lọc, tìm kiếm, xem chi tiết và cập nhật trạng thái
export default function AdminOrdersPage() {
  // Đọc tham số ?id từ URL để tự động lọc theo mã đơn hàng nếu có
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialOrderId = searchParams.get('id');

  // State danh sách đơn hàng, phân trang và bộ lọc tìm kiếm
  const [orders, setOrders] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState(initialOrderId || '');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  // State modal chi tiết đơn hàng và ID đơn đang cập nhật trạng thái
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // Gọi API lấy danh sách đơn hàng theo trang và bộ lọc
  const fetchOrders = async (currentPage = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getOrders({
        page: currentPage,
        limit: 15,
        search,
        status: selectedStatus,
      });

      if (res.success && res.data) {
        setOrders(res.data.items || []);
        setTotalItems(res.data.total || 0);
        setTotalPages(res.data.total_pages || 1);
        setPage(res.data.page || 1);
      } else {
        setError(res.error?.message || 'Không thể tải danh sách đơn hàng.');
      }
    } catch (err) {
      setError('Lỗi kết nối khi tải danh sách đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  // Tự động tải lại từ trang 1 khi từ khóa tìm kiếm hoặc trạng thái lọc thay đổi
  useEffect(() => {
    fetchOrders(1);
  }, [search, selectedStatus]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchOrders(newPage);
    }
  };

  // Cập nhật trạng thái đơn hàng và đồng bộ lại modal chi tiết nếu đang mở
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setActionMsg(null);
    try {
      const res = await adminService.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setActionMsg({ type: 'success', text: `Cập nhật trạng thái Đơn hàng #${orderId} sang "${STATUS_META[newStatus]?.label}" thành công!` });
        await fetchOrders(page);

        // Update selected modal order if open
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(res.data);
        }
      } else {
        setActionMsg({ type: 'error', text: res.error?.message || 'Chuyển trạng thái đơn hàng thất bại.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Lỗi máy chủ khi cập nhật đơn hàng.' });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-orders-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">
            <ShoppingCart size={24} /> Quản lý Đơn hàng
          </h1>
          <p className="admin-page-subtitle">Theo dõi, duyệt và cập nhật tiến trình đơn hàng</p>
        </div>

        <button className="btn-secondary btn-sm" onClick={() => fetchOrders(page)}>
          <RefreshCw size={14} className={loading ? 'spin-icon' : ''} /> Làm mới
        </button>
      </div>

      {actionMsg && (
        <div className={`admin-alert alert-${actionMsg.type}`}>
          {actionMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {actionMsg.text}
        </div>
      )}

      {/* Thanh tìm kiếm và lọc theo trạng thái đơn hàng */}
      <div className="admin-filter-bar">
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Tìm theo Mã đơn (#123), Tên khách hoặc SĐT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PENDING">Chờ xác nhận (PENDING)</option>
          <option value="CONFIRMED">Đã xác nhận (CONFIRMED)</option>
          <option value="PREPARING">Đang pha chế (PREPARING)</option>
          <option value="READY">Sẵn sàng (READY)</option>
          <option value="COMPLETED">Hoàn thành (COMPLETED)</option>
          <option value="CANCELLED">Đã hủy (CANCELLED)</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading-screen">
          <RefreshCw size={24} className="spin-icon" />
          <p>Đang tải đơn hàng...</p>
        </div>
      ) : error ? (
        <div className="admin-error-card">
          <AlertCircle size={40} className="error-icon" />
          <p>{error}</p>
          <button className="btn-primary btn-sm" onClick={() => fetchOrders(1)}>Thử lại</button>
        </div>
      ) : orders.length === 0 ? (
        <div className="admin-empty-card">
          <ShoppingCart size={48} className="empty-icon" />
          <p>Không tìm thấy đơn hàng nào.</p>
        </div>
      ) : (
        <>
          <div className="admin-table-card">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Số điện thoại</th>
                  <th>Địa chỉ</th>
                  <th>Tổng tiền</th>
                  <th>Cập nhật trạng thái</th>
                  <th>Thời gian</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const meta = STATUS_META[order.status] || STATUS_META.PENDING;
                  return (
                    <tr key={order.id}>
                      <td className="code-cell">#{order.id}</td>
                      <td><strong>{order.customer_name}</strong></td>
                      <td>{order.customer_phone}</td>
                      <td className="truncate-cell" title={order.customer_address}>{order.customer_address}</td>
                      <td>
                        <ProductPrice price={order.total_amount} className="price-bold" />
                      </td>
                      <td>
                        <select
                          className={`status-select-badge ${meta.color}`}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          disabled={updatingId === order.id || order.status === 'COMPLETED' || order.status === 'CANCELLED'}
                        >
                          <option value="PENDING">Chờ xác nhận</option>
                          <option value="CONFIRMED">Đã xác nhận</option>
                          <option value="PREPARING">Đang pha chế</option>
                          <option value="READY">Sẵn sàng</option>
                          <option value="COMPLETED">Hoàn thành</option>
                          <option value="CANCELLED">Đã hủy</option>
                        </select>
                      </td>
                      <td>{new Date(order.created_at).toLocaleString('vi-VN')}</td>
                      <td>
                        <button className="action-btn view-btn" onClick={() => setSelectedOrder(order)}>
                          <Eye size={16} /> Xem
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Điều khiển phân trang */}
          <div className="admin-pagination">
            <span className="pagination-info">
              Hiển thị {orders.length} trên tổng số {totalItems} đơn hàng
            </span>

            <div className="pagination-buttons">
              <button
                className="btn-secondary btn-sm"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft size={16} /> Trước
              </button>
              <span className="page-indicator">Trang {page} / {totalPages}</span>
              <button
                className="btn-secondary btn-sm"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
              >
                Sau <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal xem chi tiết đơn hàng và tiến trình trạng thái */}
      {selectedOrder && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card modal-lg">
            <div className="modal-header-flex">
              <h2 className="modal-title">Chi tiết Đơn hàng #{selectedOrder.id}</h2>
              <button className="modal-close-btn" onClick={() => setSelectedOrder(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-order-modal-body">
              <OrderStatusTimeline status={selectedOrder.status} updatedAt={selectedOrder.updated_at} />

              <div className="order-modal-grid">
                <div className="order-modal-section">
                  <h4><User size={16} /> Thông tin khách hàng</h4>
                  <p><strong>Người nhận:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>Điện thoại:</strong> {selectedOrder.customer_phone}</p>
                  <p><strong>Địa chỉ:</strong> {selectedOrder.customer_address}</p>
                  {selectedOrder.note && <p><strong>Ghi chú:</strong> {selectedOrder.note}</p>}
                </div>

                <div className="order-modal-section">
                  <h4>🛒 Dữ liệu sản phẩm (Giá Snapshot DB)</h4>
                  <ul className="order-modal-items">
                    {selectedOrder.items?.map((item) => (
                      <li key={item.id} className="order-modal-item">
                        <span>{item.product_name} × {item.quantity}</span>
                        <ProductPrice price={item.subtotal} />
                      </li>
                    ))}
                  </ul>
                  <div className="order-modal-total">
                    <span>Tổng tiền đơn hàng:</span>
                    <ProductPrice price={selectedOrder.total_amount} className="price-bold-lg" />
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setSelectedOrder(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
