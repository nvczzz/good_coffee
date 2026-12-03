import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Plus, Edit3, Trash2, Info } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';

export default function AddressesPage() {
  const { user } = useAuth();

  const handleActionNotice = () => {
    alert('Backend chưa hỗ trợ API CRUD sổ địa chỉ giao hàng (GET/POST/PATCH/DELETE /api/addresses).');
  };

  return (
    <div className="account-subpage-container">
      {/* Breadcrumb Navigation */}
      <nav className="account-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">Trang chủ</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item">Tài khoản</span>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item active">Địa chỉ</span>
      </nav>

      {/* Header Title Block */}
      <div className="account-subpage-header-flex">
        <div>
          <h1 className="account-subpage-title">Địa chỉ nhận hàng</h1>
          <p className="account-subpage-subtitle">Quản lý địa chỉ sử dụng cho các đơn hàng của bạn tại GOOD COFFEE.</p>
        </div>

        <button
          type="button"
          className="btn-accent btn-sm"
          onClick={handleActionNotice}
        >
          <Plus size={16} /> Thêm địa chỉ mới
        </button>
      </div>

      {/* Backend requirement notice tag */}
      <div className="backend-requirement-notice">
        <Info size={16} className="notice-icon" />
        <span>Backend chưa hỗ trợ quản lý sổ địa chỉ riêng (Địa chỉ được ghi nhận trực tiếp theo từng đơn hàng tại Checkout).</span>
      </div>

      {/* Address Cards List */}
      <div className="addresses-cards-list">
        <div className="address-item-card default-address">
          <div className="address-card-header">
            <div className="address-user-block">
              <h4 className="address-receiver-name">{user?.name || 'Người nhận'}</h4>
              <span className="address-default-badge">Địa chỉ mặc định</span>
            </div>

            <div className="address-card-actions">
              <button
                type="button"
                className="btn-address-action"
                onClick={handleActionNotice}
                aria-label="Chỉnh sửa địa chỉ"
              >
                <Edit3 size={15} /> Chỉnh sửa
              </button>
              <button
                type="button"
                className="btn-address-action btn-action-danger"
                onClick={handleActionNotice}
                aria-label="Xóa địa chỉ"
              >
                <Trash2 size={15} /> Xóa
              </button>
            </div>
          </div>

          <div className="address-card-body">
            <p className="address-phone-text">Số điện thoại: <strong>{user?.phone || 'Chưa cập nhật'}</strong></p>
            <p className="address-full-location">
              Địa chỉ: <strong>Địa chỉ giao hàng sẽ được ghi nhận khi bạn thực hiện đặt hàng tại trang Thanh Toán (Checkout).</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
