import React, { useState, useEffect, useRef, useMemo, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import productService from '../services/productService.js';
import { getProductImage, matchesProductQuery } from '../utils/product.js';
import { formatVND } from '../utils/format.js';

const PLACEHOLDER_SUGGESTIONS = [
  'Tìm cà phê yêu thích của bạn...',
  'Khám phá hương vị mới...',
];

// Thanh tìm kiếm nhanh trên Navbar (desktop & mobile) kèm gợi ý theo thời gian thực
export default function NavSearchBar({ isMobile = false, onNavigate }) {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchProducts, setSearchProducts] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [hasLoadedSearch, setHasLoadedSearch] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Hiệu ứng gõ chữ cho placeholder khi ô tìm kiếm đang trống
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Hiệu ứng gõ chữ cho placeholder khi ô tìm kiếm đang trống
  useEffect(() => {
    if (prefersReducedMotion || searchQuery.length > 0) return undefined;

    const currentPhrase = PLACEHOLDER_SUGGESTIONS[phraseIndex];
    let delay = isDeleting ? 40 : 75;
    if (!isDeleting && charIndex === currentPhrase.length) delay = 1600;
    else if (isDeleting && charIndex === 0) delay = 350;

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentPhrase.length) setCharIndex((prev) => prev + 1);
        else setIsDeleting(true);
      } else if (charIndex > 0) {
        setCharIndex((prev) => prev - 1);
      } else {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % PLACEHOLDER_SUGGESTIONS.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, phraseIndex, searchQuery, prefersReducedMotion]);

  // Hiệu ứng gõ chữ cho placeholder khi ô tìm kiếm đang trống
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsSearchOpen(false);
        setActiveSuggestionIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Tải danh sách món đang bán 1 lần khi người dùng bắt đầu tìm kiếm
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
    if (!deferredSearchQuery.trim()) return [];
    return searchProducts.filter((p) => matchesProductQuery(p, deferredSearchQuery)).slice(0, 6);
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

  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchOpen(false);
    setActiveSuggestionIndex(-1);
    inputRef.current?.focus();
  };

  const handleSelectSuggestion = (productId) => {
    setIsSearchOpen(false);
    setActiveSuggestionIndex(-1);
    onNavigate?.();
    navigate(`/product/${productId}`);
  };

  const handleSubmitSearch = () => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setIsSearchOpen(false);
    setActiveSuggestionIndex(-1);
    onNavigate?.();
    navigate(`/menu?search=${encodeURIComponent(trimmed)}`);
  };

  // Hỗ trợ điều hướng gợi ý bằng bàn phím (Mũi tên lên/xuống, Enter, Esc)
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

  const showSearchDropdown = isSearchOpen && searchQuery.trim().length >= 1;
  const animatedPlaceholderText = PLACEHOLDER_SUGGESTIONS[phraseIndex].slice(0, charIndex);
  const listboxId = isMobile ? 'mobile-nav-search-listbox' : 'nav-search-listbox';
  const inputId = isMobile ? 'mobile-nav-menu-search' : 'nav-menu-search';

  return (
    <div
      ref={containerRef}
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
          ref={inputRef}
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
            onClick={handleClearSearch}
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
                      <span className="nav-search-price">{formatVND(product.price)}</span>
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
}
