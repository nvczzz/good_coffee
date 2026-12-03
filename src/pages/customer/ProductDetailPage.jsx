import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, ShoppingBag, CheckCircle2, AlertCircle, ShieldCheck, Star } from 'lucide-react';
import { fetchProductById, fetchToppings } from '../../services/coffeeService';
import { formatCurrency } from '../../lib/utils';
import { useCart } from '../../contexts/CartContext';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [toppingsList, setToppingsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Customization States
  const [selectedSize, setSelectedSize] = useState('M'); // 'S' | 'M' | 'L'
  const [selectedToppings, setSelectedToppings] = useState([]); // array of topping objects
  const [quantity, setQuantity] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);

  // Size pricing options from prompt
  const SIZE_OPTIONS = [
    { name: 'S', label: 'Size Small (S)', adjustment: 0 },
    { name: 'M', label: 'Size Medium (M)', adjustment: 5000 },
    { name: 'L', label: 'Size Large (L)', adjustment: 10000 },
  ];

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const [prodData, topData] = await Promise.all([
          fetchProductById(id),
          fetchToppings(),
        ]);
        setProduct(prodData);
        // Ensure toppings are aligned with Brewly defaults if empty
        setToppingsList(
          topData && topData.length > 0
            ? topData
            : [
                { id: 't1', name: 'Thêm shot Espresso', price: 10000, is_available: true },
                { id: 't2', name: 'Kem cheese', price: 10000, is_available: true },
                { id: 't3', name: 'Hạt hạnh nhân', price: 5000, is_available: true },
              ]
        );
      } catch (err) {
        console.error('Error loading product detail:', err);
        setError('Sản phẩm không tồn tại hoặc đã bị gỡ.');
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-12 space-y-6">
        <div className="h-8 bg-stone-200 animate-pulse w-32 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-96 bg-stone-200 animate-pulse rounded-3xl" />
          <div className="space-y-4">
            <div className="h-10 bg-stone-200 animate-pulse w-3/4 rounded-xl" />
            <div className="h-6 bg-stone-200 animate-pulse w-1/2 rounded-xl" />
            <div className="h-24 bg-stone-200 animate-pulse rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white p-8 rounded-3xl border border-rose-200 text-center space-y-4 shadow-sm">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-[#241A14]">{error || 'Không tìm thấy sản phẩm'}</h2>
        <button
          onClick={() => navigate('/menu')}
          className="px-6 py-3 bg-[#6F4E37] text-white font-bold text-sm rounded-2xl hover:bg-[#4A3022]"
        >
          Quay lại Menu
        </button>
      </div>
    );
  }

  // Calculate pricing dynamically
  const currentSizeObj = SIZE_OPTIONS.find((s) => s.name === selectedSize) || SIZE_OPTIONS[1];
  const sizeAdjustment = currentSizeObj.adjustment;
  const basePrice = Number(product.price);
  const toppingsCost = selectedToppings.reduce((sum, t) => sum + Number(t.price || 0), 0);
  const unitPrice = basePrice + sizeAdjustment + toppingsCost;
  const totalPrice = unitPrice * quantity;

  // Thumbnail images list
  const thumbnails = [
    product.image_url || 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800',
    'https://images.unsplash.com/photo-1534778101976-62847782c213?w=800',
    'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=800',
  ];

  const toggleTopping = (topping) => {
    if (selectedToppings.some((t) => t.id === topping.id)) {
      setSelectedToppings(selectedToppings.filter((t) => t.id !== topping.id));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  const handleAddToCart = () => {
    if (!product.is_available) return;
    addToCart(product, selectedSize, sizeAdjustment, selectedToppings, quantity);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Back button */}
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#6F4E37] hover:text-[#4A3022] bg-white px-4 py-2.5 rounded-2xl border border-[#E8E0D7] shadow-xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại thực đơn
      </Link>

      {/* TWO COLUMN DESKTOP LAYOUT */}
      <div className="bg-white rounded-3xl border border-[#E8E0D7] overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-10">
        {/* LEFT COLUMN: LARGE COFFEE IMAGE + THUMBNAIL GALLERY */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-[#F8F5F0] border border-[#E8E0D7] relative shadow-inner">
            <img
              src={thumbnails[activeThumb]}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {!product.is_available && (
              <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center">
                <span className="bg-rose-600 text-white font-extrabold px-6 py-2 rounded-full text-base shadow-lg">
                  TẠM HẾT HÀNG
                </span>
              </div>
            )}
          </div>

          {/* THUMBNAIL GALLERY */}
          <div className="flex items-center gap-3">
            {thumbnails.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveThumb(idx)}
                className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                  activeThumb === idx ? 'border-[#6F4E37] ring-2 ring-[#6F4E37]/30 scale-105' : 'border-[#E8E0D7] opacity-70 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="p-4 bg-[#F8F5F0] rounded-2xl border border-[#E8E0D7] flex items-center gap-3 text-xs text-[#806F63]">
            <ShieldCheck className="w-5 h-5 text-[#6F4E37] shrink-0" />
            <span>Pha chế thủ công nguyên chất. Đảm bảo hương vị mượt mà chuẩn gu Brewly.</span>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT INFORMATION & CUSTOMIZATION */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {/* Title & Rating */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-extrabold text-[#6F4E37] uppercase tracking-wider">
                  Brewly Special Coffee
                </span>
                {/* Rating Badge */}
                <div className="flex items-center gap-1 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 text-xs font-bold text-amber-900">
                  <div className="flex items-center text-amber-500">
                    {'★'.repeat(5)}
                  </div>
                  <span>{product.rating || 4.8}</span>
                  <span className="text-[#806F63] font-normal">({product.review_count || 120} đánh giá)</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-[#241A14]">
                {product.name}
              </h1>

              <p className="text-sm text-[#806F63] mt-3 leading-relaxed">
                {product.description || 'Cà phê espresso kết hợp với sữa tươi, tạo nên hương vị mịn màng và cân bằng.'}
              </p>
            </div>

            {/* Base Price Display */}
            <div className="pt-3 border-t border-[#E8E0D7] flex items-baseline gap-2">
              <span className="text-3xl font-black text-[#6F4E37]">
                {formatCurrency(basePrice)}
              </span>
              <span className="text-xs text-[#806F63]">/ ly giá chuẩn</span>
            </div>

            {/* SIZE SELECTOR */}
            <div className="space-y-2.5">
              <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                Chọn Size (*)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {SIZE_OPTIONS.map((size) => {
                  const sizeCalculatedPrice = basePrice + size.adjustment;
                  return (
                    <button
                      key={size.name}
                      type="button"
                      onClick={() => setSelectedSize(size.name)}
                      className={`py-3 px-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center min-h-[56px] cursor-pointer ${
                        selectedSize === size.name
                          ? 'border-[#6F4E37] bg-[#6F4E37]/10 text-[#6F4E37] font-black ring-2 ring-[#6F4E37]/20 shadow-xs'
                          : 'border-[#E8E0D7] text-[#241A14] hover:bg-[#F8F5F0]'
                      }`}
                    >
                      <span className="text-base font-black">Size {size.name}</span>
                      <span className="text-xs font-bold text-[#806F63] mt-0.5">
                        {formatCurrency(sizeCalculatedPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TOPPING SELECTOR WITH CHECKBOXES */}
            <div className="space-y-2.5 pt-2">
              <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                Topping tự chọn
              </label>
              <div className="space-y-2">
                {toppingsList.map((topping) => {
                  const isChecked = selectedToppings.some((t) => t.id === topping.id);
                  return (
                    <label
                      key={topping.id}
                      onClick={() => toggleTopping(topping)}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                        isChecked
                          ? 'border-[#6F4E37] bg-[#F8F5F0] font-bold shadow-xs'
                          : 'border-[#E8E0D7] hover:bg-[#F8F5F0]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by parent div click
                          className="w-4 h-4 text-[#6F4E37] rounded-md focus:ring-[#6F4E37] border-stone-300"
                        />
                        <span className="text-sm text-[#241A14]">{topping.name}</span>
                      </div>
                      <span className="text-xs font-black text-[#6F4E37]">
                        +{formatCurrency(topping.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* QUANTITY SELECTOR */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                Số lượng
              </label>
              <div className="inline-flex items-center bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl p-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-xl bg-white text-[#241A14] flex items-center justify-center shadow-xs disabled:opacity-40 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="w-14 text-center font-black text-lg text-[#241A14]">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-xl bg-[#6F4E37] text-white flex items-center justify-center shadow-xs hover:bg-[#4A3022] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* PRIMARY CTA WITH DYNAMIC PRICE INSIDE */}
          <div className="pt-6 border-t border-[#E8E0D7] space-y-4">
            <button
              id="add-to-cart-detail-btn"
              onClick={handleAddToCart}
              disabled={!product.is_available}
              className={`w-full py-4 px-6 rounded-2xl font-black text-base flex items-center justify-center gap-3 shadow-lg transition-all min-h-[54px] cursor-pointer ${
                product.is_available
                  ? 'bg-[#6F4E37] hover:bg-[#4A3022] text-white active:scale-[0.98]'
                  : 'bg-stone-300 text-stone-500 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>
                {product.is_available
                  ? `Thêm vào giỏ · ${formatCurrency(totalPrice)}`
                  : 'Sản phẩm hết hàng'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
