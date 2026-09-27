import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, Activity, LogIn, LogOut, UserPlus, User, ShoppingBag } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const { cartCount } = useCart();
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (path) => location.pathname === path;

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    navigate('/login');
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <Coffee size={24} color="#faedcd" />
          <span>Cà Phê AI</span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Trang chủ
          </Link>
          <Link to="/menu" className={`nav-link ${isActive('/menu') ? 'active' : ''}`}>
            Thực đơn
          </Link>
          <Link to="/cart" className={`nav-link nav-cart-link ${isActive('/cart') ? 'active' : ''}`}>
            <ShoppingBag size={18} />
            <span>Giỏ hàng</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
          <Link to="/health" className={`nav-link ${isActive('/health') ? 'active' : ''}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <Activity size={16} /> API Health
            </span>
          </Link>



          {/* Auth nav: only shown when auth state is resolved */}
          {!isLoading && (
            isAuthenticated && user ? (
              <>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
                    Admin
                  </Link>
                )}
                <div className="nav-user">
                  <User size={16} />
                  <span className="nav-user__name">{user.name}</span>
                  <span className="nav-user__badge">{user.role}</span>
                </div>
                <button
                  id="navbar-logout"
                  className="nav-btn nav-btn--logout"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <LogOut size={16} />
                  {loggingOut ? '...' : 'Đăng xuất'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={`nav-btn nav-btn--ghost ${isActive('/login') ? 'active' : ''}`}>
                  <LogIn size={16} />
                  Đăng nhập
                </Link>
                <Link to="/register" className="nav-btn nav-btn--primary">
                  <UserPlus size={16} />
                  Đăng ký
                </Link>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
