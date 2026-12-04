import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User, Package, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import ProfileAvatar from '../profile/ProfileAvatar.jsx';

// Sidebar điều hướng khu vực tài khoản cá nhân trên desktop
export default function AccountSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  // Đăng xuất và chuyển hướng về trang đăng nhập
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="account-sidebar-card">
      {/* User Info Header */}
      <div className="sidebar-user-header">
        <div className="sidebar-avatar-wrapper">
          <ProfileAvatar name={user?.name} src={user?.avatar_url} size="medium" />
        </div>
        <div className="sidebar-user-details">
          <h3 className="sidebar-user-name">{user?.name || 'Người dùng'}</h3>
          <p className="sidebar-user-email">{user?.email || ''}</p>
          <span className={`sidebar-role-pill role-${user?.role?.toLowerCase()}`}>
            {user?.role === 'ADMIN' ? 'Quản trị viên' : 'Khách hàng'}
          </span>
        </div>
      </div>

      <div className="sidebar-divider" />

      {/* Navigation Items */}
      <nav className="sidebar-nav-list" aria-label="Menu tài khoản">
        <NavLink
          to="/profile"
          className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
        >
          <User size={18} />
          <span>Hồ sơ của tôi</span>
        </NavLink>

        <NavLink
          to="/orders"
          className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
        >
          <Package size={18} />
          <span>Đơn hàng</span>
        </NavLink>

        <NavLink
          to="/security"
          className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
        >
          <Shield size={18} />
          <span>Bảo mật tài khoản</span>
        </NavLink>
      </nav>

      <div className="sidebar-divider" />

      {/* Logout Action */}
      <button
        type="button"
        className="sidebar-logout-btn"
        onClick={handleLogout}
        disabled={loggingOut}
      >
        <LogOut size={18} />
        <span>{loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
      </button>
    </aside>
  );
}
