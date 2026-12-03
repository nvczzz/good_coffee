import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee, ArrowRight, Sparkles, Clock, ShieldCheck, Zap } from 'lucide-react';
import { fetchProducts } from '../../services/coffeeService';
import { ProductCard } from '../../components/customer/ProductCard';

export const HomePage = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const products = await fetchProducts();
        const featured = products.filter((p) => p.is_featured);
        setFeaturedProducts(featured.length > 0 ? featured.slice(0, 4) : products.slice(0, 4));
      } catch (err) {
        console.error('Failed to load home products:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-16 pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-[#4A3022] text-white shadow-xl border border-[#6F4E37]/30 min-h-[440px] flex items-center">
        {/* Background Image Overlay with warm coffee lighting */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=1600&auto=format&fit=crop&q=80"
            alt="Brewly Coffee Shop Warm Atmosphere"
            className="w-full h-full object-cover object-center opacity-35 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#4A3022] via-[#4A3022]/90 to-transparent" />
        </div>

        <div className="relative z-10 p-8 sm:p-12 md:p-16 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-[#B8895B]/25 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#B8895B]/40 text-amber-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#B8895B]" />
            <span>Good Coffee · Better Days</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight text-white">
            Cà phê ngon <br />
            <span className="text-[#B8895B]">mỗi ngày</span>
          </h1>

          <p className="text-stone-200 text-base sm:text-lg font-medium leading-relaxed">
            Đậm vị · Thơm ngon · Tươi mới
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              id="hero-order-now-btn"
              onClick={() => navigate('/menu')}
              className="px-8 py-4 bg-[#6F4E37] hover:bg-[#B8895B] text-white font-extrabold text-base rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Đặt cà phê ngay</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate('/menu')}
              className="px-7 py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-base rounded-2xl backdrop-blur-md border border-white/20 transition-all cursor-pointer"
            >
              Xem menu
            </button>
          </div>
        </div>
      </section>

      {/* WHY BREWLY - THREE BENEFITS */}
      <section className="space-y-4">
        <div className="text-center">
          <h2 className="text-xs font-bold text-[#806F63] uppercase tracking-widest">Trải nghiệm Brewly</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Benefit 1 */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E0D7] shadow-xs flex items-start gap-4 hover:border-[#6F4E37]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#F8F5F0] text-[#6F4E37] flex items-center justify-center shrink-0 border border-[#E8E0D7]">
              <Coffee className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-[#241A14] text-base">Phục vụ tươi mỗi ngày</h3>
              <p className="text-xs text-[#806F63] mt-1 leading-relaxed">
                Hạt cà phê nguyên chất 100% được chiết xuất tươi mới cho mỗi tách.
              </p>
            </div>
          </div>

          {/* Benefit 2 */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E0D7] shadow-xs flex items-start gap-4 hover:border-[#6F4E37]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#F8F5F0] text-[#6F4E37] flex items-center justify-center shrink-0 border border-[#E8E0D7]">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-[#241A14] text-base">Đặt hàng nhanh</h3>
              <p className="text-xs text-[#806F63] mt-1 leading-relaxed">
                Quét mã QR tại bàn hoặc đặt online chỉ trong vài thao tác đơn giản.
              </p>
            </div>
          </div>

          {/* Benefit 3 */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E0D7] shadow-xs flex items-start gap-4 hover:border-[#6F4E37]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#F8F5F0] text-[#2E8B57] flex items-center justify-center shrink-0 border border-[#E8E0D7]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-[#241A14] text-base">Thanh toán an toàn</h3>
              <p className="text-xs text-[#806F63] mt-1 leading-relaxed">
                Hỗ trợ đa dạng phương thức thanh toán an toàn, minh bạch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COFFEE SECTION */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#241A14] tracking-tight">
              Cà phê nổi bật
            </h2>
            <p className="text-sm text-[#806F63] mt-1">Những lựa chọn được yêu thích nhất</p>
          </div>

          <button
            onClick={() => navigate('/menu')}
            className="text-sm font-bold text-[#6F4E37] hover:text-[#4A3022] flex items-center gap-1.5 group cursor-pointer"
          >
            <span>Xem menu</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 bg-[#E8E0D7]/50 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* PROMOTIONAL COFFEE SECTION */}
      <section className="relative rounded-3xl bg-gradient-to-r from-[#4A3022] to-[#6F4E37] overflow-hidden text-white p-8 sm:p-12 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h3 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              "Chiếc ly cà phê <br />
              là điều tuyệt vời <br />
              để bắt đầu ngày mới."
            </h3>
            <p className="text-stone-300 text-sm sm:text-base">
              Thưởng thức tách Cold Brew thanh mát hoặc Espresso đậm đà rang xay nguyên chất từ Brewly.
            </p>
            <button
              onClick={() => navigate('/menu')}
              className="mt-2 inline-flex items-center gap-2 px-7 py-3.5 bg-[#B8895B] hover:bg-amber-600 text-white font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer"
            >
              <span>Khám phá menu →</span>
            </button>
          </div>

          <div className="relative aspect-4/3 rounded-2xl overflow-hidden border border-white/20 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800&auto=format&fit=crop&q=80"
              alt="Brewly Coffee Cup Photography"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
