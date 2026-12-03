import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Flame, Star, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { useCart } from '../../contexts/CartContext';

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.is_available) return;
    // Default size M (+5000đ adjustment)
    addToCart(product, 'M', 5000, [], 1);
  };

  const rating = product.rating || 4.8;

  return (
    <div
      id={`product-card-${product.id}`}
      className="group bg-white rounded-2xl border border-[#E8E0D7] overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col h-full"
    >
      {/* Product Image */}
      <Link to={`/product/${product.id}`} className="relative aspect-4/3 overflow-hidden bg-[#F8F5F0]">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
          {product.is_featured && (
            <span className="bg-[#6F4E37] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <Flame className="w-3 h-3 fill-amber-300 text-amber-300" /> Best Seller
            </span>
          )}
          {!product.is_available && (
            <span className="bg-rose-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Tạm hết
            </span>
          )}
        </div>

        {/* Rating Badge */}
        <div className="absolute bottom-2.5 right-2.5 bg-white/90 backdrop-blur-xs text-[#241A14] text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
          <span>{rating}</span>
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <Link to={`/product/${product.id}`}>
            <h3 className="text-base font-extrabold text-[#241A14] group-hover:text-[#6F4E37] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#806F63] mt-1 line-clamp-2 leading-relaxed">
            {product.description || 'Cà phê nguyên chất đậm đà chuẩn gu Brewly.'}
          </p>
        </div>

        {/* Price & Add Button */}
        <div className="mt-4 pt-3 border-t border-[#E8E0D7] flex items-center justify-between">
          <div>
            <span className="text-xs text-[#806F63] block font-medium">Giá từ</span>
            <span className="text-base font-black text-[#6F4E37]">
              {formatCurrency(product.price)}
            </span>
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={!product.is_available}
            id={`add-btn-${product.id}`}
            aria-label={`Thêm ${product.name} vào giỏ hàng`}
            className={`min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
              product.is_available
                ? 'bg-[#6F4E37] hover:bg-[#4A3022] text-white active:scale-95 cursor-pointer'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            {product.is_available ? (
              <>
                <Plus className="w-4 h-4" />
                <span>Thêm</span>
              </>
            ) : (
              'Hết hàng'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
