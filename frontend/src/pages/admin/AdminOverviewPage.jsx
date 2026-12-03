import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, ShoppingCart, Coffee, Clock, ArrowRight, RefreshCw, AlertCircle
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import ProductPrice from '../../components/product/ProductPrice.jsx';

const STATUS_META = {
  PENDING:    { label: 'Chờ xác nhận',  color: 'status-pending' },
  CONFIRMED:  { label: 'Đã xác nhận',   color: 'status-confirmed' },
  PREPARING:  { label: 'Đang pha chế',  color: 'status-preparing' },
  READY:      { label: 'Sẵn sàng',      color: 'status-ready' },
  COMPLETED:  { label: 'Hoàn thành',    color: 'status-completed' },
  CANCELLED:  { label: 'Đã huỷ',        color: 'status-cancelled' },
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOverviewData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, ordersRes] = await Promise.all([
        adminService.getStats(),
        adminService.getOrders({ limit: 5 })
      ]);

      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      } else {
        setError(statsRes.error?.message || 'Không thể tải thống kê.');
      }

      if (ordersRes.success && ordersRes.data?.items) {
        setRecentOrders(ordersRes.data.items);
      }
    } catch (err) {
      setError('Lỗi kết nối khi tải dữ liệu tổng quan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverviewData();
  }, []);

  if (loading) {
    return (
      <div className="admin-loading-screen">
        <RefreshCw size={24} className="spin-icon" />
        <p>Đang tải dữ liệu tổng quan...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="admin-error-card">
        <AlertCircle size={40} className="error-icon" />
        <p>{error || 'Lỗi tải dữ liệu.'}</p>
        <button className="btn-primary btn-sm" onClick={fetchOverviewData}>Thử lại</button>
      </div>
    );
  }

  return (
    <div className="admin-overview-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Bảng điều khiển Tổng quan</h1>
          <p className="admin-page-subtitle">Theo dõi các chỉ số kinh doanh chính của cửa hàng</p>
        </div>

        <button className="btn-secondary btn-sm" onClick={fetchOverviewData}>
          <RefreshCw size={14} /> Làm mới
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="admin-stats-grid">
        {/* Card 1: Revenue */}
        <div className="stat-card stat-card-revenue">
          <div className="stat-card-icon">
            <DollarSign size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-label">Doanh thu hoàn thành</span>
            <ProductPrice price={stats.total_revenue} className="stat-value revenue-text" />
          </div>
        </div>

        {/* Card 2: Total Orders */}
        <div className="stat-card">
          <div className="stat-card-icon icon-orders">
            <ShoppingCart size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-label">Tổng đơn hàng</span>
            <span className="stat-value">{stats.total_orders}</span>
          </div>
        </div>

        {/* Card 3: Pending Orders */}
        <div className="stat-card">
          <div className="stat-card-icon icon-pending">
            <Clock size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-label">Đơn chờ xác nhận</span>
            <span className="stat-value highlight-amber">{stats.pending_orders}</span>
          </div>
        </div>

        {/* Card 4: Total Products */}
        <div className="stat-card">
          <div className="stat-card-icon icon-products">
            <Coffee size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-label">Tổng sản phẩm</span>
            <span className="stat-value">{stats.total_products}</span>
          </div>
        </div>
      </div>

      {/* Breakdown bar */}
      <div className="admin-breakdown-card">
        <h3>Trạng thái đơn hàng hiện tại</h3>
        <div className="breakdown-pills">
          <div className="breakdown-pill pill-pending">
            <span>Chờ xác nhận:</span> <strong>{stats.pending_orders}</strong>
          </div>
          <div className="breakdown-pill pill-preparing">
            <span>Đang pha chế:</span> <strong>{stats.preparing_orders}</strong>
          </div>
          <div className="breakdown-pill pill-ready">
            <span>Sẵn sàng:</span> <strong>{stats.ready_orders}</strong>
          </div>
          <div className="breakdown-pill pill-completed">
            <span>Hoàn thành:</span> <strong>{stats.completed_orders}</strong>
          </div>
          <div className="breakdown-pill pill-cancelled">
            <span>Đã hủy:</span> <strong>{stats.cancelled_orders}</strong>
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="admin-section-card">
        <div className="section-card-header">
          <h2>Đơn hàng mới nhất</h2>
          <Link to="/admin/orders" className="btn-link">
            Xem tất cả đơn hàng <ArrowRight size={14} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="admin-empty-text">Chưa có đơn hàng nào.</p>
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Số điện thoại</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Thời gian</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const meta = STATUS_META[order.status] || STATUS_META.PENDING;
                  return (
                    <tr key={order.id}>
                      <td className="code-cell">#{order.id}</td>
                      <td><strong>{order.customer_name}</strong></td>
                      <td>{order.customer_phone}</td>
                      <td><ProductPrice price={order.total_amount} /></td>
                      <td>
                        <span className={`status-badge ${meta.color}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td>{new Date(order.created_at).toLocaleString('vi-VN')}</td>
                      <td>
                        <Link to={`/admin/orders?id=${order.id}`} className="btn-link-sm">
                          Chi tiết
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
