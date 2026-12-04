import React from 'react';
import { NavLink } from 'react-router-dom';
import { User, Package, Shield } from 'lucide-react';

// Thanh điều hướng dạng tab ngang cho khu vực tài khoản trên màn hình nhỏ
export default function AccountMobileNav() {
  return (
    <nav className="account-mobile-nav" aria-label="Điều hướng tài khoản di động">
      <div className="mobile-nav-scroll-container">
        <NavLink
          to="/profile"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
        >
          <User size={16} />
          <span>Hồ sơ</span>
        </NavLink>

        <NavLink
          to="/orders"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
        >
          <Package size={16} />
          <span>Đơn hàng</span>
        </NavLink>

        <NavLink
          to="/security"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
        >
          <Shield size={16} />
          <span>Bảo mật</span>
        </NavLink>
      </div>
    </nav>
  );
}
