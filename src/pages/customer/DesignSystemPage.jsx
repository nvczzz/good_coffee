import React, { useState } from 'react';
import { Coffee, CheckCircle2, AlertCircle, Loader2, Plus, Minus, ShoppingBag, Search, Sparkles, MapPin, Heart, Shield, Star, Sun, Snowflake, Flame } from 'lucide-react';

export const DesignSystemPage = () => {
  const [copiedColor, setCopiedColor] = useState('');

  const COLORS = [
    { name: 'Primary', hex: '#6F4E37', usage: 'Chủ đạo, CTA chính, Header logo' },
    { name: 'Primary Dark', hex: '#4A3022', usage: 'Hover CTA, Hero bg, Footer bg' },
    { name: 'Background', hex: '#F8F5F0', usage: 'Nền ứng dụng, Card container' },
    { name: 'Surface', hex: '#FFFFFF', usage: 'Nền card, Modal, Form container' },
    { name: 'Text Main', hex: '#241A14', usage: 'Tiêu đề, Văn bản chính, Giá tiền' },
    { name: 'Secondary Text', hex: '#806F63', usage: 'Mô tả ngắn, Subtitle, Caption' },
    { name: 'Border', hex: '#E8E0D7', usage: 'Đường viền card, Divider, Input border' },
    { name: 'Success', hex: '#2E8B57', usage: 'Thành công, Trạng thái Hoàn thành' },
    { name: 'Accent', hex: '#B8895B', usage: 'Điểm nhấn, Badge Best Seller, Glow' },
  ];

  const copyToClipboard = (hex) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(''), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-16 pb-24 pt-4">
      {/* HEADER */}
      <div className="bg-[#4A3022] text-white p-8 sm:p-12 rounded-3xl space-y-4 shadow-xl border border-[#6F4E37]">
        <div className="inline-flex items-center gap-2 bg-[#B8895B]/30 px-4 py-1.5 rounded-full text-amber-200 text-xs font-extrabold border border-[#B8895B]/40">
          <Sparkles className="w-3.5 h-3.5" /> Brewly Design System v1.0
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
          Hệ Thống Thiết Kế UI/UX — Brewly
        </h1>
        <p className="text-stone-300 text-sm sm:text-base max-w-2xl leading-relaxed">
          Quy chuẩn thiết kế giao diện thương mại dành riêng cho chuỗi cà phê Brewly: Bảng màu chuẩn coffee aesthetic, typography Inter, 8px grid system, interactive states và mobile-first touch controls.
        </p>
      </div>

      {/* 1. COLOR SYSTEM */}
      <section className="space-y-6">
        <div className="border-b border-[#E8E0D7] pb-3">
          <h2 className="text-2xl font-black text-[#241A14]">1. Bảng Màu Thương Hiệu (Color Palette)</h2>
          <p className="text-xs text-[#806F63] mt-1">Tone màu cà phê ấm áp, hài hòa, độ tương phản đạt chuẩn WCAG AA.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {COLORS.map((color) => (
            <div
              key={color.name}
              onClick={() => copyToClipboard(color.hex)}
              className="bg-white p-5 rounded-3xl border border-[#E8E0D7] shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div
                className="w-full h-24 rounded-2xl mb-4 shadow-inner border border-black/10 flex items-end justify-end p-3"
                style={{ backgroundColor: color.hex }}
              >
                <span className="text-xs font-mono font-bold px-2 py-1 rounded-md bg-black/40 text-white backdrop-blur-xs">
                  {copiedColor === color.hex ? 'COPIED!' : color.hex}
                </span>
              </div>
              <h3 className="font-extrabold text-base text-[#241A14] group-hover:text-[#6F4E37] transition-colors">
                {color.name}
              </h3>
              <p className="text-xs text-[#806F63] mt-1">{color.usage}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. TYPOGRAPHY */}
      <section className="space-y-6">
        <div className="border-b border-[#E8E0D7] pb-3">
          <h2 className="text-2xl font-black text-[#241A14]">2. Phông Chữ & Thang Cấp Bậc (Typography)</h2>
          <p className="text-xs text-[#806F63] mt-1">Font family Inter với tỷ lệ phân cấp rõ ràng trên Desktop & Mobile.</p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-6">
          <div className="border-b border-[#E8E0D7] pb-4">
            <span className="text-xs font-bold text-[#806F63] block mb-1">H1 — Large Heading (40-56px Desktop / 32-36px Mobile)</span>
            <p className="text-4xl sm:text-5xl font-black text-[#241A14]">Cà phê ngon mỗi ngày</p>
          </div>

          <div className="border-b border-[#E8E0D7] pb-4">
            <span className="text-xs font-bold text-[#806F63] block mb-1">H2 — Section Title (28-36px Desktop / 24-28px Mobile)</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#241A14]">Cà phê nổi bật & Bán chạy</p>
          </div>

          <div className="border-b border-[#E8E0D7] pb-4">
            <span className="text-xs font-bold text-[#806F63] block mb-1">H3 — Component Card Title (18-22px)</span>
            <p className="text-xl font-bold text-[#241A14]">Latte Sữa Tươi Đặc Biệt</p>
          </div>

          <div className="border-b border-[#E8E0D7] pb-4">
            <span className="text-xs font-bold text-[#806F63] block mb-1">Body Text (15-16px)</span>
            <p className="text-base text-[#241A14] leading-relaxed">
              Cà phê espresso kết hợp với sữa tươi, tạo nên hương vị mịn màng và cân bằng.
            </p>
          </div>

          <div>
            <span className="text-xs font-bold text-[#806F63] block mb-1">Small / Caption (13-14px)</span>
            <p className="text-xs text-[#806F63]">★ 4.8 (120 đánh giá) · Size M (+5.000đ) · 100% Robusta nguyên chất</p>
          </div>
        </div>
      </section>

      {/* 3. BUTTONS & INTERACTIVE STATES */}
      <section className="space-y-6">
        <div className="border-b border-[#E8E0D7] pb-3">
          <h2 className="text-2xl font-black text-[#241A14]">3. Trạng Thái Nút Bấm (Interactive Button States)</h2>
          <p className="text-xs text-[#806F63] mt-1">Nút bấm có ít nhất 44px touch target trên mobile và đủ 8 trạng thái tương tác.</p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Default</span>
            <button className="w-full min-h-[44px] py-3 px-6 bg-[#6F4E37] text-white font-extrabold rounded-2xl shadow-xs">
              Thêm vào giỏ
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Hover</span>
            <button className="w-full min-h-[44px] py-3 px-6 bg-[#4A3022] text-white font-extrabold rounded-2xl shadow-md">
              Thêm vào giỏ
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Focus / Active</span>
            <button className="w-full min-h-[44px] py-3 px-6 bg-[#6F4E37] text-white font-extrabold rounded-2xl ring-4 ring-[#6F4E37]/30 scale-[0.98]">
              Thêm vào giỏ
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Disabled</span>
            <button disabled className="w-full min-h-[44px] py-3 px-6 bg-stone-200 text-stone-400 font-extrabold rounded-2xl cursor-not-allowed">
              Hết hàng
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Loading</span>
            <button disabled className="w-full min-h-[44px] py-3 px-6 bg-[#6F4E37] text-white font-extrabold rounded-2xl flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Đang xử lý...
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Success</span>
            <button className="w-full min-h-[44px] py-3 px-6 bg-[#2E8B57] text-white font-extrabold rounded-2xl flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Đã thêm giỏ
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Error</span>
            <button className="w-full min-h-[44px] py-3 px-6 bg-rose-600 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4" /> Thử lại
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-[#806F63]">Secondary Ghost</span>
            <button className="w-full min-h-[44px] py-3 px-6 bg-[#F8F5F0] border border-[#E8E0D7] text-[#241A14] font-extrabold rounded-2xl hover:bg-[#E8E0D7]">
              Xem menu
            </button>
          </div>
        </div>
      </section>

      {/* 4. STATUS BADGES */}
      <section className="space-y-6">
        <div className="border-b border-[#E8E0D7] pb-3">
          <h2 className="text-2xl font-black text-[#241A14]">4. Huy Hiệu & Trạng Thái Đơn Hàng (Status Badges)</h2>
          <p className="text-xs text-[#806F63] mt-1">Màu sắc trực quan phân biệt 5 trạng thái quy trình đơn hàng Brewly.</p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs flex flex-wrap gap-4 items-center">
          <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
            ⏳ Đã đặt
          </span>

          <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-blue-100 text-blue-900 border border-blue-300 animate-pulse">
            ☕ Đang pha chế
          </span>

          <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-[#2E8B57]/15 text-[#2E8B57] border border-[#2E8B57]/40">
            🎉 Sẵn sàng
          </span>

          <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-stone-100 text-stone-800 border border-stone-300">
            ✅ Hoàn thành
          </span>

          <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-rose-100 text-rose-900 border border-rose-300">
            ❌ Đã hủy
          </span>
        </div>
      </section>

      {/* 5. FORM CONTROLS & INPUTS */}
      <section className="space-y-6">
        <div className="border-b border-[#E8E0D7] pb-3">
          <h2 className="text-2xl font-black text-[#241A14]">5. Form & Ô Nhập Liệu (Inputs & Textarea)</h2>
          <p className="text-xs text-[#806F63] mt-1">Focus ring chuẩn thương hiệu, nhãn label rõ ràng.</p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#241A14]">Ô tìm kiếm (Search Input)</label>
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#806F63]" />
              <input
                type="text"
                placeholder="Tìm món cà phê..."
                className="w-full pl-10 pr-4 py-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl text-sm text-[#241A14] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#241A14]">Ghi chú đơn hàng (Textarea)</label>
            <textarea
              rows={2}
              placeholder="Ghi chú cho Barista (ít đá, không đường...)"
              className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl text-sm text-[#241A14] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
