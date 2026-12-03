import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Coffee, ArrowLeft } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { formatCurrency } from '../../lib/utils';

export const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const serviceFee = 0; // Phí dịch vụ: Miễn phí
  const totalAmount = cartSubtotal + serviceFee;

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white p-8 sm:p-12 rounded-3xl border border-[#E8E0D7] text-center space-y-6 shadow-xs">
        <div className="w-20 h-20 bg-[#F8F5F0] rounded-full flex items-center justify-center mx-auto text-[#6F4E37]">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-[#241A14]">Giỏ hàng đang trống</h2>
          <p className="text-xs sm:text-sm text-[#806F63]">
            Bạn chưa chọn món cà phê nào. Hãy khám phá thực đơn thơm nức ngay nhé!
          </p>
        </div>
        <Link
          to="/menu"
          id="empty-cart-see-menu-btn"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-sm rounded-2xl shadow-md transition-all cursor-pointer"
        >
          <Coffee className="w-4 h-4" />
          <span>Xem Thực Đơn Cà Phê</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-28 md:pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6F4E37] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Tiếp tục chọn món
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[#241A14] tracking-tight">
            Giỏ Hàng Brewly
          </h1>
        </div>

        <button
          onClick={clearCart}
          className="text-xs text-rose-700 hover:text-rose-900 font-bold flex items-center gap-1 bg-rose-50 px-3.5 py-2 rounded-xl border border-rose-200 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Xóa tất cả
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: CART ITEM LIST */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.cartItemId}
              id={`cart-item-${item.cartItemId}`}
              className="bg-white p-4 sm:p-5 rounded-3xl border border-[#E8E0D7] shadow-xs flex flex-col sm:flex-row sm:items-center gap-4 relative"
            >
              {/* Product Thumbnail */}
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F8F5F0] shrink-0 border border-[#E8E0D7]">
                <img
                  src={item.image_url || 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800'}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Item Info */}
              <div className="flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-base text-[#241A14] leading-snug">{item.name}</h3>
                  <button
                    onClick={() => removeFromCart(item.cartItemId)}
                    className="text-stone-400 hover:text-rose-600 p-1.5 transition-colors cursor-pointer"
                    title="Xóa món"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#806F63]">
                  <span className="bg-[#F8F5F0] text-[#6F4E37] font-bold px-2.5 py-0.5 rounded-md border border-[#E8E0D7]">
                    Size {item.size}
                  </span>

                  {item.toppings && item.toppings.length > 0 && (
                    <span className="text-stone-600 font-medium">
                      + {item.toppings.map((t) => t.name).join(', ')}
                    </span>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-[#806F63] font-medium">
                    Đơn giá: {formatCurrency(item.unit_price)}
                  </span>

                  <span className="text-base font-black text-[#6F4E37]">
                    {formatCurrency(item.unit_price * item.quantity)}
                  </span>
                </div>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl p-1 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.cartItemId, -1)}
                  className="w-9 h-9 rounded-lg bg-white text-[#241A14] flex items-center justify-center shadow-xs hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <span className="w-8 text-center font-black text-sm text-[#241A14]">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  onClick={() => updateQuantity(item.cartItemId, 1)}
                  className="w-9 h-9 rounded-lg bg-[#6F4E37] text-white flex items-center justify-center shadow-xs hover:bg-[#4A3022] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY (DESKTOP) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-6 h-fit sticky top-24">
          <h2 className="text-lg font-black text-[#241A14] border-b border-[#E8E0D7] pb-3">
            Tóm Tắt Đơn Hàng
          </h2>

          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between text-[#806F63]">
              <span>Tạm tính ({cart.reduce((sum, i) => sum + i.quantity, 0)} món)</span>
              <span className="font-bold text-[#241A14]">{formatCurrency(cartSubtotal)}</span>
            </div>

            <div className="flex justify-between text-[#806F63]">
              <span>Phí dịch vụ</span>
              <span className="font-bold text-[#2E8B57]">Miễn phí</span>
            </div>

            <div className="border-t border-[#E8E0D7] pt-4 flex justify-between items-center">
              <span className="font-black text-[#241A14]">Tổng cộng</span>
              <span className="text-2xl font-black text-[#6F4E37]">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>

          <button
            id="proceed-checkout-btn"
            onClick={() => navigate('/checkout')}
            className="w-full py-4 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-base rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>Đặt hàng →</span>
          </button>

          <p className="text-[11px] text-center text-[#806F63]">
            🔒 Đơn hàng được xử lý tức thì tới Barista Brewly.
          </p>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM CHECKOUT CTA */}
      <div className="lg:hidden fixed bottom-14 left-0 right-0 z-40 bg-white border-t border-[#E8E0D7] p-4 shadow-xl flex items-center justify-between">
        <div>
          <span className="text-xs text-[#806F63] block font-semibold">Tổng cộng</span>
          <span className="text-xl font-black text-[#6F4E37]">
            {formatCurrency(totalAmount)}
          </span>
        </div>

        <button
          onClick={() => navigate('/checkout')}
          className="px-7 py-3.5 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-sm rounded-2xl shadow-md flex items-center gap-2 cursor-pointer"
        >
          <span>Đặt hàng</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
