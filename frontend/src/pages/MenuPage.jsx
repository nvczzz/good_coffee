import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import categoryService from '../services/categoryService';
import productService from '../services/productService';
import CategoryList from '../components/category/CategoryList';
import ProductGrid from '../components/product/ProductGrid';
import Loading from '../components/common/Loading';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

export default function MenuPage() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState(null);

  // Fetch categories list on mount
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

  // Fetch products when category, activeSearch or page changes
  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    setError(null);

    const params = {
      page,
      limit: 12,
      category_id: selectedCategory || '',
      search: activeSearch || '',
      status: 'ACTIVE',
    };

    const res = await productService.getProducts(params);

    if (res.success && res.data) {
      setProducts(res.data.items || []);
      setTotalPages(res.data.total_pages || 1);
      setTotalProducts(res.data.total || 0);
    } else {
      setError(res.error?.message || 'Không thể tải danh sách sản phẩm.');
    }
    setLoadingProducts(false);
  }, [page, selectedCategory, activeSearch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setPage(1);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveSearch(searchTerm);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setActiveSearch('');
    setPage(1);
  };

  return (
    <div className="menu-page">
      {/* Menu Header */}
      <section className="menu-header">
        <h1 className="menu-title">Thực Đơn Cà Phê</h1>
        <p className="menu-subtitle">
          Thưởng thức hương vị cà phê phin nguyên chất và các thức uống sáng tạo.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="search-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm cà phê, trà, bánh ngọt..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="search-clear-btn"
                title="Xóa tìm kiếm"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <button type="submit" className="btn-primary search-submit-btn">
            Tìm kiếm
          </button>
        </form>
      </section>

      {/* Category Navigation */}
      {!loadingCategories && (
        <CategoryList
          categories={categories}
          selectedCategoryId={selectedCategory}
          onSelectCategory={handleCategorySelect}
        />
      )}

      {/* Active Search & Filter info */}
      {activeSearch && (
        <div className="filter-summary">
          <span>Kết quả tìm kiếm cho: <strong>"{activeSearch}"</strong> ({totalProducts} sản phẩm)</span>
          <button onClick={handleClearSearch} className="btn-link">Bỏ lọc tìm kiếm</button>
        </div>
      )}

      {/* Main Content Area */}
      {loadingProducts ? (
        <Loading message="Đang tải thực đơn..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProducts} />
      ) : products.length === 0 ? (
        <EmptyState
          title="Không tìm thấy sản phẩm"
          message={
            activeSearch
              ? `Không tìm thấy món nào phù hợp với từ khóa "${activeSearch}".`
              : 'Hiện chưa có sản phẩm nào trong danh mục này.'
          }
          actionText={activeSearch ? 'Xem tất cả món' : undefined}
          onAction={activeSearch ? handleClearSearch : undefined}
        />
      ) : (
        <>
          <ProductGrid products={products} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="pagination-btn"
              >
                <ChevronLeft size={18} /> Trước
              </button>
              <span className="pagination-info">
                Trang {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                className="pagination-btn"
              >
                Sau <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
