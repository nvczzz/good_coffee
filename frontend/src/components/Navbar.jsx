import React, { useState, useEffect, useRef, useMemo, useDeferredValue } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogIn, LogOut, UserPlus, User, ShoppingCart, Package,
  Menu, X, ChevronDown, Shield, Search, Sun, Moon, Home, Coffee
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import ProfileAvatar from './profile/ProfileAvatar.jsx';
import productService from '../services/productService.js';
import { getProductImage } from './product/ProductCard.jsx';

const PLACEHOLDER_SUGGESTIONS = [
  'Tìm cà phê yêu thích của bạn...',
  'Khám phá hương vị mới...',
];

function normalizeVietnameseText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function formatPriceVND(price) {
  return `${new Intl.NumberFormat('vi-VN').format(Number(price || 0))} đ`;
}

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

  // Inline Instant Search States
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchProducts, setSearchProducts] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [hasLoadedSearch, setHasLoadedSearch] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  // Animated Typing Placeholder States
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const dropdownRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  // Close dropdown & mobile menu on page change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  // Listen for reduced motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Typing animation for search placeholder; stops immediately when user starts typing
  useEffect(() => {
    if (prefersReducedMotion || searchQuery.length > 0) return undefined;

    const currentPhrase = PLACEHOLDER_SUGGESTIONS[phraseIndex];
    let delay = isDeleting ? 40 : 75;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 1600;
    } else if (isDeleting && charIndex === 0) {
      delay = 350;
    }

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentPhrase.length) {
          setCharIndex((prev) => prev + 1);
        } else {
          setIsDeleting(true);
        }
      } else {
        if (charIndex > 0) {
          setCharIndex((prev) => prev - 1);
        } else {
          setIsDeleting(false);
          setPhraseIndex((prev) => (prev + 1) % PLACEHOLDER_SUGGESTIONS.length);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, phraseIndex, searchQuery, prefersReducedMotion]);

  // Click outside listener for user dropdown & search suggestions
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      const clickedInsideDesktopSearch = desktopSearchRef.current?.contains(event.target);
      const clickedInsideMobileSearch = mobileSearchRef.current?.contains(event.target);
      if (!clickedInsideDesktopSearch && !clickedInsideMobileSearch) {
        setIsSearchOpen(false);
        setActiveSuggestionIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const ensureSearchProductsLoaded = async () => {
    if (hasLoadedSearch || loadingSearch) return;
    setLoadingSearch(true);
    try {
      const res = await productService.getProducts({ limit: 100, status: 'ACTIVE' });
      if (res.success && Array.isArray(res.data?.items)) {
        setSearchProducts(res.data.items);
      }
      setHasLoadedSearch(true);
    } catch (err) {
      console.error('Error loading search suggestions:', err);
    } finally {
      setLoadingSearch(false);
    }
  };

  const searchSuggestions = useMemo(() => {
    const normalizedQuery = normalizeVietnameseText(deferredSearchQuery);
    if (!normalizedQuery) return [];
    return searchProducts
      .filter((product) => {
        const nameNorm = normalizeVietnameseText(product.name);
        const catNorm = normalizeVietnameseText(product.category?.name || '');
        const slugNorm = normalizeVietnameseText(product.slug || '');
        return (
          nameNorm.includes(normalizedQuery) ||
          catNorm.includes(normalizedQuery) ||
          slugNorm.includes(normalizedQuery)
        );
      })
      .slice(0, 6);
  }, [searchProducts, deferredSearchQuery]);

  const handleSearchChange = (e) => {
    const nextValue = e.target.value;
    setSearchQuery(nextValue);
    setActiveSuggestionIndex(-1);

    if (nextValue.trim().length >= 1) {
      ensureSearchProductsLoaded();
      setIsSearchOpen(true);
    } else {
      setIsSearchOpen(false);
    }
  };

  const handleSearchFocus = () => {
    ensureSearchProductsLoaded();
    if (searchQuery.trim().length >= 1) {
      setIsSearchOpen(true);
    }
  };

  const handleClearSearch = (isMobile = false) => {
    setSearchQuery('');
    setIsSearchOpen(false);
    setActiveSuggestionIndex(-1);
    (isMobile ? mobileInputRef : desktopInputRef).current?.focus();
  };

  const handleSelectSuggestion = (productId) => {
    setIsSearchOpen(false);
    setActiveSuggestionIndex(-1);
    setMobileMenuOpen(false);
    navigate(`/product/${productId}`);
  };

  const handleSubmitSearch = () => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setIsSearchOpen(false);
    setActiveSuggestionIndex(-1);
    setMobileMenuOpen(false);
    navigate(`/menu?search=${encodeURIComponent(trimmed)}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
      setActiveSuggestionIndex(-1);
      return;
    }

    if (e.key === 'ArrowDown' && isSearchOpen && searchSuggestions.length > 0) {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % searchSuggestions.length);
      return;
    }

    if (e.key === 'ArrowUp' && isSearchOpen && searchSuggestions.length > 0) {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev <= 0 ? searchSuggestions.length - 1 : prev - 1));
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (isSearchOpen && activeSuggestionIndex >= 0 && searchSuggestions[activeSuggestionIndex]) {
        handleSelectSuggestion(searchSuggestions[activeSuggestionIndex].id);
      } else {
        handleSubmitSearch();
      }
    }
  };

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  }

  const showSearchDropdown = isSearchOpen && searchQuery.trim().length >= 1;
  const animatedPlaceholderText = PLACEHOLDER_SUGGESTIONS[phraseIndex].slice(0, charIndex);

  const renderSearchBar = ({ isMobile = false }) => {
    const listboxId = isMobile ? 'mobile-nav-search-listbox' : 'nav-search-listbox';
    const inputId = isMobile ? 'mobile-nav-menu-search' : 'nav-menu-search';

    return (
      <div
        ref={isMobile ? mobileSearchRef : desktopSearchRef}
        className={`nav-search-container ${isMobile ? 'nav-search-mobile' : 'nav-search-desktop'}`}
      >
        <div
          className="nav-search-input-wrap"
          role="combobox"
          aria-expanded={showSearchDropdown}
          aria-haspopup="listbox"
          aria-owns={listboxId}
        >
          <Search size={16} className="nav-search-icon" aria-hidden="true" />
          <input
            ref={isMobile ? mobileInputRef : desktopInputRef}
            id={inputId}
            name="menuSearch"
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={handleSearchFocus}
            onKeyDown={handleSearchKeyDown}
            placeholder={prefersReducedMotion ? 'Tìm kiếm món...' : ''}
            aria-label="Tìm kiếm sản phẩm"
            aria-autocomplete="list"
            aria-controls={listboxId}
            autoComplete="off"
            className="nav-search-input"
          />
          {!prefersReducedMotion && searchQuery.length === 0 && (
            <span className="nav-search-animated-placeholder" aria-hidden="true">
              <span>{animatedPlaceholderText}</span>
              <span className="nav-search-caret" />
            </span>
          )}
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleClearSearch(isMobile)}
              className="nav-search-clear"
              aria-label="Xóa nội dung tìm kiếm"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {showSearchDropdown && (
          <div
            id={listboxId}
            role="listbox"
            aria-label="Gợi ý sản phẩm"
            className="nav-search-dropdown"
          >
            {loadingSearch && !hasLoadedSearch ? (
              <div className="nav-search-status">Đang tìm kiếm...</div>
            ) : searchSuggestions.length === 0 ? (
              <div className="nav-search-empty">Không tìm thấy sản phẩm phù hợp</div>
            ) : (
              <ul className="nav-search-list">
                {searchSuggestions.map((product, index) => (
                  <li key={product.id} role="option" aria-selected={activeSuggestionIndex === index}>
                    <button
                      type="button"
                      className={`nav-search-item ${activeSuggestionIndex === index ? 'is-active' : ''}`}
                      onClick={() => handleSelectSuggestion(product.id)}
                    >
                      <img
                        src={getProductImage(product)}
                        alt={product.name}
                        className="nav-search-thumb"
                        loading="lazy"
                      />
                      <div className="nav-search-info">
                        <span className="nav-search-name">{product.name}</span>
                        <span className="nav-search-price">{formatPriceVND(product.price)}</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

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
        {renderSearchBar({ isMobile: false })}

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
          {renderSearchBar({ isMobile: true })}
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
