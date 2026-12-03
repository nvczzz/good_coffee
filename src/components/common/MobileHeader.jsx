import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Coffee, MapPin, ShoppingBag, Search, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

export const MobileHeader = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tableParam = searchParams.get('table');
  const { cartCount } = useCart();

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearchModal(false);
    }
  };

  return (
    <>
      <div className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E8E0D7] px-4 py-3 shadow-xs">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#6F4E37] flex items-center justify-center text-white shadow-xs">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black text-[#241A14] leading-tight block">
                Brewly
              </span>
              <span className="text-[10px] font-semibold text-[#806F63] block">
                Good Coffee · Better Days
              </span>
            </div>
          </Link>

          {/* Controls: Table status + Search + Cart */}
          <div className="flex items-center gap-2">
            {tableParam && (
              <div className="flex items-center gap-1 bg-amber-50 text-amber-900 text-[11px] font-bold px-2.5 py-1 rounded-full border border-amber-200">
                <MapPin className="w-3 h-3 text-amber-700" />
                <span>Bàn {tableParam}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSearchModal(true)}
              className="p-2 rounded-xl bg-[#F8F5F0] text-[#806F63] border border-[#E8E0D7] active:bg-[#E8E0D7]"
              title="Tìm kiếm"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/cart"
              className="relative p-2 rounded-xl bg-[#F8F5F0] text-[#6F4E37] border border-[#E8E0D7] active:bg-[#E8E0D7]"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#6F4E37] text-white text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* MOBILE SEARCH MODAL */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-16 px-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-sm shadow-xl border border-[#E8E0D7] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#241A14]">Tìm kiếm món</h3>
              <button
                onClick={() => setShowSearchModal(false)}
                className="p-1 rounded-lg text-[#806F63]"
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
                placeholder="Tên cà phê..."
                className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm text-[#241A14] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
              />
              <button
                type="submit"
                className="w-full py-3 bg-[#6F4E37] text-white text-sm font-bold rounded-xl"
              >
                Tìm ngay
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
