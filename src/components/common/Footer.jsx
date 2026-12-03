import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, MapPin, Phone, Mail, Clock, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#4A3022] text-[#F8F5F0] pt-12 pb-24 md:pb-12 border-t border-[#6F4E37]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand & Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#6F4E37] flex items-center justify-center text-white">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-white block leading-none">
                  Brewly
                </span>
                <span className="text-[11px] font-semibold text-amber-200 block mt-1">
                  Good Coffee · Better Days
                </span>
              </div>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed">
              Thương hiệu cà phê chuẩn vị mượt mà. Hạt cà phê được lựa chọn kỹ lưỡng, rang tươi mới và pha chế tận tâm cho mỗi ngày của bạn tràn đầy năng lượng.
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="text-base font-bold text-white mb-4 border-b border-amber-800/40 pb-2">
              Liên Kết Quick Access
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <Link to="/" className="hover:text-amber-300 transition-colors">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-amber-300 transition-colors">
                  Menu
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-amber-300 transition-colors">
                  Đơn hàng
                </Link>
              </li>
              <li>
                <Link to="/design-system" className="hover:text-amber-300 transition-colors">
                  Design System
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact */}
          <div>
            <h4 className="text-base font-bold text-white mb-4 border-b border-amber-800/40 pb-2">
              Liên Hệ Brewly
            </h4>
            <ul className="space-y-3 text-sm text-stone-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>123 Đường Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Hotline: 1900 6868</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>contact@brewly.vn</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Service Info */}
          <div>
            <h4 className="text-base font-bold text-white mb-4 border-b border-amber-800/40 pb-2">
              Giờ Phục Vụ
            </h4>
            <div className="space-y-2 text-sm text-stone-300">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Thứ 2 - Chủ Nhật: 06:30 - 22:30</span>
              </div>
              <div className="mt-4 p-3 rounded-xl bg-amber-950/60 border border-amber-800/30 text-xs text-amber-200">
                ☕ Phục vụ cà phê tươi nguyên chất giao tận bàn qua QR code nhanh chóng!
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-amber-900/40 pt-6 text-center text-xs text-stone-400 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 Brewly. Good Coffee · Better Days. Tất cả quyền được bảo lưu.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for coffee lovers
          </p>
        </div>
      </div>
    </footer>
  );
};
