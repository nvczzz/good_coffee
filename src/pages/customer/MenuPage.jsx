import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Flame, MapPin, Coffee, AlertCircle, Sun, Snowflake, Check } from 'lucide-react';
import { fetchProducts, fetchCategories } from '../../services/coffeeService';
import { ProductCard } from '../../components/customer/ProductCard';

export const MenuPage = () => {
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table');
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [tempFilter, setTempFilter] = useState('all'); // 'all' | 'hot' | 'ice' | 'bestseller'
  const [sortByPrice, setSortByPrice] = useState('default'); // 'default' | 'asc' | 'desc'

  useEffect(() => {
    async function loadMenuData() {
      setLoading(true);
      setError(null);
      try {
        const [prodRes, catRes] = await Promise.all([fetchProducts(), fetchCategories()]);
        setProducts(prodRes || []);
        setCategories(catRes || []);
      } catch (err) {
        console.error('Error fetching menu data:', err);
        setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    }
    loadMenuData();
  }, []);

  // Update search query state if URL search param changes
  useEffect(() => {
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter((p) => String(p.category_id) === String(selectedCategory));
    }

    // Temperature / Quick Filter
    if (tempFilter === 'hot') {
      result = result.filter((p) => p.temperature === 'hot' || p.temperature === 'both');
    } else if (tempFilter === 'ice') {
      result = result.filter((p) => p.temperature === 'ice' || p.temperature === 'both');
    } else if (tempFilter === 'bestseller') {
      result = result.filter((p) => p.is_featured);
    }

    // Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // Price sort
    if (sortByPrice === 'asc') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortByPrice === 'desc') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [products, selectedCategory, searchQuery, tempFilter, sortByPrice]);

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner & Table Info */}
      <div className="bg-[#4A3022] text-white p-6 sm:p-8 rounded-3xl shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight flex items-center gap-2">
            <Coffee className="w-8 h-8 text-[#B8895B]" /> Thực Đơn Brewly
          </h1>
          <p className="text-stone-200 text-xs sm:text-sm mt-1">
            Good Coffee · Better Days — 100% Cà phê nguyên chất rang tươi
          </p>
        </div>

        {tableParam && (
          <div className="self-start sm:self-auto bg-[#B8895B] text-white font-extrabold px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-md">
            <MapPin className="w-5 h-5 text-white" />
            <span>Đang Phục Vụ Tại Bàn {tableParam}</span>
          </div>
        )}
      </div>

      {/* SEARCH & QUICK FILTERS BAR */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Top Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#806F63]" />
            <input
              type="text"
              id="search-product-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm cà phê (Espresso, Latte, Cold Brew...)"
              className="w-full pl-11 pr-10 py-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6F4E37] text-[#241A14]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400 hover:text-stone-700"
              >
                Xóa
              </button>
            )}
          </div>

          {/* Price Sorting Selector */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-[#806F63] shrink-0" />
            <select
              id="sort-price-select"
              value={sortByPrice}
              onChange={(e) => setSortByPrice(e.target.value)}
              className="w-full md:w-auto px-4 py-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl text-sm text-[#241A14] font-semibold focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
            >
              <option value="default">Sắp xếp: Mặc định</option>
              <option value="asc">Giá: Thấp → Cao</option>
              <option value="desc">Giá: Cao → Thấp</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Badges: Tất cả, Nóng, Đá, Best Seller */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-[#E8E0D7]">
          <span className="text-xs font-bold text-[#806F63] uppercase tracking-wider mr-1 hidden sm:inline">
            Bộ lọc nhanh:
          </span>

          <button
            onClick={() => setTempFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
              tempFilter === 'all'
                ? 'bg-[#6F4E37] text-white shadow-xs'
                : 'bg-[#F8F5F0] text-[#241A14] hover:bg-[#E8E0D7]'
            }`}
          >
            Tất cả
          </button>

          <button
            onClick={() => setTempFilter('hot')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
              tempFilter === 'hot'
                ? 'bg-rose-700 text-white shadow-xs'
                : 'bg-[#F8F5F0] text-[#241A14] hover:bg-[#E8E0D7]'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-rose-500" />
            <span>Nóng</span>
          </button>

          <button
            onClick={() => setTempFilter('ice')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
              tempFilter === 'ice'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-[#F8F5F0] text-[#241A14] hover:bg-[#E8E0D7]'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5 text-sky-500" />
            <span>Đá</span>
          </button>

          <button
            onClick={() => setTempFilter('bestseller')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
              tempFilter === 'bestseller'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Best Seller</span>
          </button>
        </div>
      </div>

      {/* MAIN TWO-COLUMN LAYOUT (DESKTOP) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* LEFT SIDEBAR: CATEGORIES */}
        <aside className="space-y-4">
          <div className="bg-white p-5 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-3 sticky top-24">
            <h3 className="text-sm font-extrabold text-[#241A14] uppercase tracking-wider pb-2 border-b border-[#E8E0D7] flex items-center justify-between">
              <span>Danh mục cà phê</span>
              <span className="text-xs font-normal text-[#806F63]">({products.length})</span>
            </h3>

            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-between cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#6F4E37] text-white shadow-xs'
                    : 'text-[#241A14] hover:bg-[#F8F5F0]'
                }`}
              >
                <span>Tất cả sản phẩm</span>
                {selectedCategory === 'all' && <Check className="w-4 h-4" />}
              </button>

              {categories.map((cat) => {
                const count = products.filter((p) => String(p.category_id) === String(cat.id)).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-between cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#6F4E37] text-white shadow-xs'
                        : 'text-[#241A14] hover:bg-[#F8F5F0]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className={`text-xs ${selectedCategory === cat.id ? 'text-amber-200' : 'text-[#806F63]'}`}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* RIGHT: PRODUCT GRID */}
        <main className="lg:col-span-3 space-y-6">
          {/* Active Filter Summary */}
          <div className="flex items-center justify-between text-xs font-bold text-[#806F63]">
            <span>Hiển thị {filteredProducts.length} món cà phê</span>
            {(selectedCategory !== 'all' || tempFilter !== 'all' || searchQuery !== '') && (
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setTempFilter('all');
                  setSearchQuery('');
                  setSortByPrice('default');
                }}
                className="text-[#6F4E37] underline hover:text-[#4A3022]"
              >
                Đặt lại tất cả bộ lọc
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 bg-[#E8E0D7]/40 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <div className="bg-rose-50 text-rose-800 p-8 rounded-3xl text-center space-y-3 border border-rose-200">
              <AlertCircle className="w-10 h-10 mx-auto text-rose-600" />
              <p className="font-bold">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-rose-600 text-white font-extrabold text-xs rounded-xl"
              >
                Tải lại trang
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl text-center space-y-4 border border-[#E8E0D7]">
              <Coffee className="w-12 h-12 mx-auto text-[#806F63]" />
              <h3 className="text-xl font-extrabold text-[#241A14]">Không tìm thấy cà phê phù hợp.</h3>
              <p className="text-xs text-[#806F63]">
                Thử thay đổi từ khóa tìm kiếm hoặc các bộ lọc danh mục.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setTempFilter('all');
                  setSortByPrice('default');
                }}
                className="px-6 py-3 bg-[#6F4E37] text-white text-xs font-extrabold rounded-2xl hover:bg-[#4A3022]"
              >
                Bỏ tất cả bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
