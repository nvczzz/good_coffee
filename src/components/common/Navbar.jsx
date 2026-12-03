import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, ShoppingBag, Clock, Shield, Search, User, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { isAdmin } = useAuth();
  
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isActive = (path) => location.pathname === path;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearchModal(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E8E0D7] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo & Brand */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-[#6F4E37] flex items-center justify-center text-white shadow-md shadow-[#6F4E37]/20 group-hover:bg-[#4A3022] transition-colors duration-300">
                <Coffee className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-[#241A14] group-hover:text-[#6F4E37] transition-colors block leading-none">
                  Brewly
                </span>
                <span className="text-[11px] font-semibold text-[#806F63] mt-1 block">
                  Good Coffee · Better Days
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 bg-[#F8F5F0] p-1.5 rounded-full border border-[#E8E0D7]">
              <Link
                to="/"
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                  isActive('/')
                    ? 'bg-[#6F4E37] text-white shadow-xs'
                    : 'text-[#241A14] hover:text-[#6F4E37]'
                }`}
              >
                Trang chủ
              </Link>

              <Link
                to="/menu"
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                  isActive('/menu')
                    ? 'bg-[#6F4E37] text-white shadow-xs'
                    : 'text-[#241A14] hover:text-[#6F4E37]'
                }`}
              >
                Menu
              </Link>

              <Link
                to="/orders"
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                  isActive('/orders')
                    ? 'bg-[#6F4E37] text-white shadow-xs'
                    : 'text-[#241A14] hover:text-[#6F4E37]'
                }`}
              >
                <Clock className="w-4 h-4" />
                Đơn hàng
              </Link>

              <Link
                to="/design-system"
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 text-[#806F63] hover:text-[#6F4E37] ${
                  isActive('/design-system') ? 'bg-[#E8E0D7] text-[#241A14]' : ''
                }`}
              >
                Design System
              </Link>
            </nav>

            {/* Right Action Controls: Search, Cart, Account */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search Button */}
              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="p-3 rounded-xl bg-[#F8F5F0] hover:bg-[#E8E0D7] text-[#241A14] transition-colors border border-[#E8E0D7]"
                title="Tìm kiếm cà phê"
              >
                <Search className="w-5 h-5 text-[#806F63]" />
              </button>

              {/* Cart Button */}
              <Link
                to="/cart"
                id="cart-button-nav"
                className="relative p-3 rounded-xl bg-[#F8F5F0] hover:bg-[#6F4E37]/10 text-[#241A14] transition-colors border border-[#E8E0D7] group"
                title="Giỏ hàng"
              >
                <ShoppingBag className="w-5 h-5 text-[#6F4E37] group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#6F4E37] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Account / Admin Link */}
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#6F4E37] text-[#6F4E37] hover:bg-[#6F4E37] hover:text-white transition-all text-sm font-semibold shadow-xs"
                title="Tài khoản / Quản trị"
              >
                {isAdmin ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
                <span className="hidden sm:inline">{isAdmin ? 'Admin' : 'Tài khoản'}</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* SEARCH MODAL */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-20 px-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-[#E8E0D7] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#241A14] flex items-center gap-2">
                <Search className="w-5 h-5 text-[#6F4E37]" />
                <span>Tìm kiếm cà phê</span>
              </h3>
              <button
                onClick={() => setShowSearchModal(false)}
                className="p-2 rounded-xl text-[#806F63] hover:bg-[#F8F5F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="space-y-3">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nhập tên món (Espresso, Latte, Cold Brew...)"
                className="w-full p-4 bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl text-base text-[#241A14] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSearchModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#E8E0D7] text-sm font-semibold text-[#806F63] hover:bg-[#F8F5F0]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#6F4E37] text-white text-sm font-bold hover:bg-[#4A3022]"
                >
                  Tìm kiếm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
