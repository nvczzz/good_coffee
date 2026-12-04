import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogIn, LogOut, UserPlus, User, ShoppingCart, Package,
  Menu, X, ChevronDown, Shield, Sun, Moon, Home, Coffee
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import ProfileAvatar from './profile/ProfileAvatar.jsx';
import NavSearchBar from './NavSearchBar.jsx';

// Thanh điều hướng chính: logo, tìm kiếm, giỏ hàng, đổi theme và menu tài khoản
export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const { cartCount } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('goodcoffee_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Lưu lựa chọn theme sáng/tối vào DOM và localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('goodcoffee_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const dropdownRef = useRef(null);

  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  // Close dropdown & mobile menu on page change
  // Lưu lựa chọn theme sáng/tối vào DOM và localStorage
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  // Click outside listener for user dropdown
  // Lưu lựa chọn theme sáng/tối vào DOM và localStorage
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Xử lý đăng xuất và điều hướng về trang đăng nhập
  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  }

  return (
    <header className="header">
      <div className="header-inner">
        {/* Brand Logo: GOOD COFFEE */}
        <Link to="/" className="logo" aria-label="GOOD COFFEE Trang Chủ">
          <img src="/src/assets/images/logo.png" alt="GOOD COFFEE" className="logo-img" />
          <div className="logo-text">
            <span className="brand-name">GOOD COFFEE</span>
            <span className="brand-tagline">Good Coffee - Good Day</span>
          </div>
        </Link>

        {/* Desktop Instant Search Bar (positioned before Trang chủ) */}
        <NavSearchBar isMobile={false} onNavigate={() => setMobileMenuOpen(false)} />

        {/* Desktop Navigation Links */}
        <nav className="nav-links-desktop">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            <Home size={16} />
            <span>Trang chủ</span>
          </Link>
          <Link to="/menu" className={`nav-link ${isActive('/menu') ? 'active' : ''}`}>
            <Coffee size={16} />
            <span>Thực đơn</span>
          </Link>
          <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>
            <Package size={16} />
            <span>Đơn hàng</span>
          </Link>
        </nav>

        {/* Desktop Right Actions: Theme Toggle, Cart & User Dropdown */}
        <div className="nav-actions-desktop">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Cart Icon & Counter Badge */}
          <Link to="/cart" className={`nav-cart-btn ${isActive('/cart') ? 'active' : ''}`} aria-label="Giỏ hàng">
            <span className="nav-cart-icon-wrap">
              <ShoppingCart size={19} />
              {cartCount > 0 && <span className="cart-badge-count">{cartCount}</span>}
            </span>
            <span className="cart-btn-label">Giỏ hàng</span>
          </Link>

          {/* User Auth Info */}
          {!isLoading && (
            isAuthenticated && user ? (
              <div className="user-dropdown-container" ref={dropdownRef}>
                <button
                  type="button"
                  className={`user-profile-trigger ${userDropdownOpen ? 'active' : ''}`}
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-expanded={userDropdownOpen}
                  aria-label="Menu tài khoản"
                >
                  <ProfileAvatar name={user.name} src={user.avatar_url} size="small" />
                  <span className="user-name">{user.name}</span>
                  {/* <span className={`role-pill role-${user.role.toLowerCase()}`}>
                    {user.role}
                  </span> */}
                  <ChevronDown size={14} className={`chevron-icon ${userDropdownOpen ? 'rotated' : ''}`} />
                </button>

                {userDropdownOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-header">
                      <p className="dropdown-user-name">{user.name}</p>
                      <p className="dropdown-user-email">{user.email}</p>
                    </div>

                    <div className="dropdown-divider" />

                    <Link to="/profile" className="dropdown-item">
                      <User size={16} />
                      <span>Hồ sơ của tôi</span>
                    </Link>

                    <Link to="/orders" className="dropdown-item">
                      <Package size={16} />
                      <span>Đơn hàng</span>
                    </Link>

                    <Link to="/security" className="dropdown-item">
                      <Shield size={16} />
                      <span>Bảo mật</span>
                    </Link>

                    {user.role === 'ADMIN' && (
                      <Link to="/admin" className="dropdown-item dropdown-item--admin">
                        <Shield size={16} />
                        <span>Trang Quản Trị (Admin)</span>
                      </Link>
                    )}

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      id="navbar-logout"
                      className="dropdown-item dropdown-item--logout"
                      onClick={handleLogout}
                      disabled={loggingOut}
                    >
                      <LogOut size={16} />
                      <span>{loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons-group">
                <Link to="/login" className="btn-nav-ghost">
                  <LogIn size={16} />
                  <span>Đăng nhập</span>
                </Link>
                <Link to="/register" className="btn-nav-accent">
                  <UserPlus size={16} />
                  <span>Đăng ký</span>
                </Link>
              </div>
            )
          )}
        </div>

        {/* Mobile Header Actions */}
        <div className="mobile-actions">
          <button
            type="button"
            className="theme-toggle-btn theme-toggle-btn--mobile"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/cart" className="mobile-cart-btn" aria-label="Giỏ hàng">
            <span className="nav-cart-icon-wrap">
              <ShoppingCart size={22} />
              {cartCount > 0 && <span className="cart-badge-count">{cartCount}</span>}
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          <NavSearchBar isMobile onNavigate={() => setMobileMenuOpen(false)} />
          <nav className="mobile-nav-links">
            <Link to="/" className={`mobile-nav-item ${location.pathname === '/' ? 'active' : ''}`}>
              <Home size={18} />
              <span>Trang chủ</span>
            </Link>
            <Link to="/menu" className={`mobile-nav-item ${isActive('/menu') ? 'active' : ''}`}>
              <Coffee size={18} />
              <span>Thực đơn</span>
            </Link>
            <Link to="/orders" className={`mobile-nav-item ${isActive('/orders') ? 'active' : ''}`}>
              <Package size={18} />
              <span>Đơn hàng</span>
            </Link>

            {!isLoading && (
              isAuthenticated && user ? (
                <>
                  <Link to="/profile" className={`mobile-nav-item ${isActive('/profile') ? 'active' : ''}`}>
                    <User size={18} />
                    <span>Hồ sơ</span>
                  </Link>
                  <Link to="/security" className={`mobile-nav-item ${isActive('/security') ? 'active' : ''}`}>
                    <Shield size={18} />
                    <span>Bảo mật</span>
                  </Link>

                  {user.role === 'ADMIN' && (
                    <Link to="/admin" className="mobile-nav-item mobile-nav-item--admin">
                      <Shield size={18} />
                      <span>Trang Admin</span>
                    </Link>
                  )}
                  <div className="mobile-user-card">
                    <div className="mobile-user-info">
                      <p className="mobile-user-name">{user.name}</p>
                      <p className="mobile-user-role">{user.role}</p>
                    </div>
                    <button
                      type="button"
                      className="btn-mobile-logout"
                      onClick={handleLogout}
                      disabled={loggingOut}
                    >
                      <LogOut size={16} />
                      <span>{loggingOut ? '...' : 'Đăng xuất'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="mobile-auth-buttons">
                  <Link to="/login" className="btn-mobile-ghost">
                    <LogIn size={18} /> Đăng nhập
                  </Link>
                  <Link to="/register" className="btn-mobile-accent">
                    <UserPlus size={18} /> Đăng ký
                  </Link>
                </div>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
