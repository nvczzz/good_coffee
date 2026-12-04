import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Coffee, FolderTree, ShoppingCart, LogOut, ArrowLeft, ShieldCheck, User
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';

// Layout chính của trang quản trị: kiểm tra quyền ADMIN, sidebar và nội dung
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Role check guard
  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="admin-access-denied">
        <ShieldCheck size={56} className="denied-icon" />
        <h2>Quyền truy cập bị từ chối</h2>
        <p>Khu vực này chỉ dành riêng cho tài khoản Quản trị viên (ADMIN).</p>
        <Link to="/" className="btn-primary">Trở về trang chủ</Link>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <Coffee size={24} color="#faedcd" />
          <span className="admin-brand-title">GOOD COFFEE Admin</span>
        </div>

        <nav className="admin-nav-menu">
          <NavLink to="/admin" end className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Tổng quan</span>
          </NavLink>

          <NavLink to="/admin/products" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
            <Coffee size={18} />
            <span>Sản phẩm</span>
          </NavLink>

          <NavLink to="/admin/categories" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
            <FolderTree size={18} />
            <span>Danh mục</span>
          </NavLink>

          <NavLink to="/admin/orders" className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
            <ShoppingCart size={18} />
            <span>Đơn hàng</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="btn-link admin-store-link">
            <ArrowLeft size={16} /> Xem cửa hàng
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrapper">
        <header className="admin-header">
          <div className="admin-header-title">
            <span>Hệ thống Quản trị Cửa hàng</span>
          </div>

          <div className="admin-header-user">
            <div className="admin-user-info">
              <User size={16} />
              <span className="user-name">{user.name}</span>
              <span className="admin-badge">ADMIN</span>
            </div>
            <button className="nav-btn nav-btn--logout" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </header>

        <main className="admin-content-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
