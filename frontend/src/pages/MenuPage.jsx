import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, SlidersHorizontal, Check } from 'lucide-react';
import categoryService from '../services/categoryService';
import productService from '../services/productService';
import ProductGrid from '../components/product/ProductGrid';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

const ITEMS_PER_PAGE = 9;

const PRICE_OPTIONS = [
  { id: 'under_35k', label: 'Dưới 35.000đ', min: '', max: '35000' },
  { id: '35k_45k', label: '35.000đ đến 45.000đ', min: '35000', max: '45000' },
  { id: '45k_60k', label: '45.000đ đến 60.000đ', min: '45000', max: '60000' },
  { id: 'above_60k', label: 'Trên 60.000đ', min: '60000', max: '' },
];

function MenuSkeletonGrid() {
  return (
    <div className="products-grid" aria-busy="true" aria-label="Đang tải thực đơn">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="menu-skeleton-card">
          <div className="menu-skeleton-media" />
          <div className="menu-skeleton-body">
            <div className="menu-skeleton-line menu-skeleton-line--short" />
            <div className="menu-skeleton-line menu-skeleton-line--title" />
            <div className="menu-skeleton-line" />
            <div className="menu-skeleton-line menu-skeleton-line--med" />
          </div>
        </div>
      ))}
    </div>
  );
}

function normalizeVietnameseText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchQuery = searchParams.get('search') || '';

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam ? Number(categoryParam) : null);

  // Filter & Sort States
  const [selectedPriceId, setSelectedPriceId] = useState(null);
  const [priceSectionOpen, setPriceSectionOpen] = useState(true);
  const [sortBy, setSortBy] = useState('default');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState(null);

  const selectedPriceOption =
    PRICE_OPTIONS.find((opt) => opt.id === selectedPriceId) || null;

  // Sync URL query param
  useEffect(() => {
    setSelectedCategory(categoryParam ? Number(categoryParam) : null);
  }, [categoryParam]);

  // Load Categories on mount
  useEffect(() => {
    async function loadCategories() {
      setLoadingCategories(true);
      const res = await categoryService.getCategories({ status: 'ACTIVE' });
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data);
      }
      setLoadingCategories(false);
    }
    loadCategories();
  }, []);

  // Fetch Products with category, price, sort, search, and page params from backend
  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    setError(null);

    const params = {
      page,
      limit: searchQuery ? 100 : ITEMS_PER_PAGE,
      category_id: selectedCategory || '',
      status: 'ACTIVE',
      min_price: selectedPriceOption?.min || '',
      max_price: selectedPriceOption?.max || '',
      sort: sortBy,
    };

    const res = await productService.getProducts(params);

    if (res.success && res.data) {
      let items = [...(res.data.items || [])];
      let pagesCount = res.data.total_pages || 1;

      if (searchQuery.trim()) {
        const normalizedQuery = normalizeVietnameseText(searchQuery);
        items = items.filter((p) => {
          const nameNorm = normalizeVietnameseText(p.name);
          const catNorm = normalizeVietnameseText(p.category?.name || '');
          const slugNorm = normalizeVietnameseText(p.slug || '');
          return (
            nameNorm.includes(normalizedQuery) ||
            catNorm.includes(normalizedQuery) ||
            slugNorm.includes(normalizedQuery)
          );
        });
        pagesCount = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
        const startIdx = (page - 1) * ITEMS_PER_PAGE;
        items = items.slice(startIdx, startIdx + ITEMS_PER_PAGE);
      }

      setProducts(items);
      setTotalPages(pagesCount);
    } else {
      setError(res.error?.message || 'Không thể tải danh sách sản phẩm.');
    }
    setLoadingProducts(false);
  }, [page, selectedCategory, searchQuery, selectedPriceOption, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setPage(1);
    const nextParams = {};
    if (catId) nextParams.category = catId;
    if (searchQuery) nextParams.search = searchQuery;
    setSearchParams(nextParams);
  };

  const handleClearSearchQuery = () => {
    const nextParams = {};
    if (selectedCategory) nextParams.category = selectedCategory;
    setSearchParams(nextParams);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setSelectedPriceId(null);
    setSortBy('default');
    setSearchParams({});
    setPage(1);
  };

  const hasActiveSidebarFilters =
    selectedCategory !== null || selectedPriceId !== null;

  const handleTogglePriceOption = (optionId) => {
    setSelectedPriceId((prev) => (prev === optionId ? null : optionId));
    setPage(1);
  };

  const activeCategoryName =
    categories.find((c) => c.id === selectedCategory)?.name || '';

  const renderFilterGroups = (idPrefix) => (
    <>
      {/* Category Filter */}
      {!loadingCategories && categories.length > 0 && (
        <div className="filter-group">
          <h4 className="filter-group-title">Danh mục</h4>
          <div className="filter-options-list">
            <label className="filter-radio-item">
              <input
                type="radio"
                name={`${idPrefix}-category`}
                checked={selectedCategory === null}
                onChange={() => handleCategorySelect(null)}
              />
              <span>Tất cả danh mục</span>
            </label>
            {categories.map((cat) => (
              <label key={cat.id} className="filter-radio-item">
                <input
                  type="radio"
                  name={`${idPrefix}-category`}
                  checked={selectedCategory === cat.id}
                  onChange={() => handleCategorySelect(cat.id)}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Card Selector */}
      <div className="filter-group">
        <button
          type="button"
          className="filter-group-toggle"
          onClick={() => setPriceSectionOpen((prev) => !prev)}
          aria-expanded={priceSectionOpen}
        >
          <span className="filter-group-title">Giá bán</span>
          {priceSectionOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {priceSectionOpen && (
          <div className="price-options-stack" role="group" aria-label="Chọn khoảng giá bán">
            {PRICE_OPTIONS.map((option) => {
              const isSelected = selectedPriceId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleTogglePriceOption(option.id)}
                  className={`price-option-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <span className="price-option-corner" aria-hidden="true">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="menu-page">
      {/* Compact Cafe Menu Header */}
      <section className="menu-header-bar" aria-label="Tiêu đề thực đơn">
        <div className="menu-header-top">
          <div>
            <nav className="breadcrumb menu-breadcrumb" aria-label="Breadcrumb">
              <Link to="/" className="breadcrumb-link">Trang chủ</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">Thực đơn</span>
            </nav>
            <h1 className="menu-title typography-h1">Thực đơn đồ uống</h1>
            <p className="menu-subtitle typography-body">
              Pha chế tươi mới mỗi ngày từ hạt Arabica & Robusta tuyển chọn.
            </p>
          </div>
        </div>
      </section>

      {/* Product Catalog Toolbar */}
      <div className="menu-catalog-toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className="btn-mobile-filter"
            onClick={() => setMobileFilterOpen(true)}
          >
            <SlidersHorizontal size={16} />
            <span>Bộ lọc</span>
            {hasActiveSidebarFilters && <span className="filter-active-dot" aria-hidden="true" />}
          </button>

          {activeCategoryName && (
            <span className="toolbar-search-badge">
              Danh mục: <strong>{activeCategoryName}</strong>
              <button
                type="button"
                onClick={() => handleCategorySelect(null)}
                className="toolbar-search-clear"
                aria-label="Bỏ lọc danh mục"
              >
                <X size={13} />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="toolbar-search-badge">
              Tìm: <strong>"{searchQuery}"</strong>
              <button
                type="button"
                onClick={handleClearSearchQuery}
                className="toolbar-search-clear"
                aria-label="Xóa từ khóa tìm kiếm"
              >
                <X size={13} />
              </button>
            </span>
          )}

          {selectedPriceOption && (
            <span className="toolbar-search-badge">
              Giá: <strong>{selectedPriceOption.label}</strong>
              <button
                type="button"
                onClick={() => {
                  setSelectedPriceId(null);
                  setPage(1);
                }}
                className="toolbar-search-clear"
                aria-label="Xóa lọc khoảng giá"
              >
                <X size={13} />
              </button>
            </span>
          )}
        </div>

        <div className="toolbar-right">
          <label htmlFor="menu-sort-select" className="toolbar-sort-label">
            Sắp xếp theo:
          </label>
          <div className="sort-dropdown-wrap">
            <select
              id="menu-sort-select"
              name="sortBy"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="sort-select"
              aria-label="Sắp xếp theo"
            >
              <option value="default">Mặc định</option>
              <option value="name_asc">Tên A → Z</option>
              <option value="name_desc">Tên Z → A</option>
              <option value="price_asc">Giá thấp</option>
              <option value="price_desc">Giá cao</option>
            </select>
          </div>
        </div>
      </div>

      {/* Simplified Filter Sidebar + Product Grid */}
      <div className="menu-main-layout">
        <aside className="menu-filter-sidebar" aria-label="Bộ lọc sản phẩm">
          <div className="filter-sidebar-header">
            <div className="filter-title-wrap">
              <SlidersHorizontal size={18} />
              <h3>Bộ lọc</h3>
            </div>
            <button type="button" onClick={handleResetFilters} className="btn-reset-filters">
              Xóa tất cả
            </button>
          </div>

          {renderFilterGroups('sidebar')}
        </aside>

        {/* Product Grid Area */}
        <section className="menu-product-area" aria-label="Danh sách sản phẩm">
          {loadingProducts ? (
            <MenuSkeletonGrid />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchProducts} />
          ) : products.length === 0 ? (
            <EmptyState
              title="Không tìm thấy thức uống"
              message="Hiện chưa có thức uống nào phù hợp với danh mục hoặc bộ lọc đã chọn."
              actionText="Xem tất cả thực đơn"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <ProductGrid products={products} />

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="pagination" aria-label="Phân trang thực đơn">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((prev) => Math.max(1, prev - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="pagination-btn"
                  >
                    <ChevronLeft size={18} /> Trước
                  </button>

                  <div className="pagination-pages">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => {
                          setPage(pageNum);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`pagination-page-btn ${page === pageNum ? 'active' : ''}`}
                        aria-current={page === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage((prev) => Math.min(totalPages, prev + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="pagination-btn"
                  >
                    Sau <ChevronRight size={18} />
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="mobile-filter-drawer-overlay"
          onClick={() => setMobileFilterOpen(false)}
          role="presentation"
        >
          <div
            className="mobile-filter-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Bộ lọc sản phẩm"
          >
            <div className="drawer-header">
              <h3>Bộ lọc sản phẩm</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Đóng bộ lọc"
              >
                <X size={20} />
              </button>
            </div>

            <div className="drawer-body">
              {renderFilterGroups('mobile')}
            </div>

            <div className="drawer-footer drawer-footer-actions">
              <button
                type="button"
                className="btn-reset-filters"
                onClick={handleResetFilters}
              >
                Xóa tất cả
              </button>
              <button
                type="button"
                className="btn-primary-gold"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setMobileFilterOpen(false)}
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
