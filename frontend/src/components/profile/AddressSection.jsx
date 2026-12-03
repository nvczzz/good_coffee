import React from 'react';
import { MapPin, Edit3, Info } from 'lucide-react';

export default function AddressSection() {
  return (
    <section className="profile-section-card" id="delivery-address">
      <div className="section-card-header">
        <div className="header-title-group">
          <div className="section-icon-badge">
            <MapPin size={18} />
          </div>
          <div>
            <h2 className="section-title">Địa chỉ nhận hàng</h2>
            <p className="section-subtitle">Địa chỉ mặc định dùng cho việc đặt hàng và giao hàng</p>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => alert('Backend chưa hỗ trợ API quản lý địa chỉ giao hàng (GET/POST/PATCH /api/addresses).')}
        >
          <Edit3 size={14} />
          <span>Chỉnh sửa địa chỉ</span>
        </button>
      </div>

      <div className="backend-requirement-notice">
        <Info size={16} className="notice-icon" />
        <span>Backend chưa hỗ trợ tính năng lưu sổ địa chỉ riêng (Sử dụng địa chỉ nhập trực tiếp khi đặt đơn).</span>
      </div>

      <div className="address-card-preview">
        <div className="address-info-block">
          <div className="address-pin-icon">
            <MapPin size={20} />
          </div>
          <div>
            <h4 className="address-label">Địa chỉ đặt hàng mặc định</h4>
            <p className="address-text">
              Địa chỉ của bạn được ghi nhận trực tiếp theo từng đơn hàng tại trang Thanh toán (Checkout).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
