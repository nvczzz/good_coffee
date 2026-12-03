import React, { useState } from 'react';
import { Settings, Save, CheckCircle2, Shield, Store, Bell, Lock } from 'lucide-react';

export const AdminSettingsPage = () => {
  const [saved, setSaved] = useState(false);
  const [shopName, setShopName] = useState('Brewly');
  const [tagline, setTagline] = useState('Good Coffee · Better Days');
  const [hotline, setHotline] = useState('1900 6868');
  const [address, setAddress] = useState('123 Đường Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh');

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#241A14] flex items-center gap-2">
          <Settings className="w-7 h-7 text-[#6F4E37]" /> Cài Đặt Hệ Thống Brewly
        </h1>
        <p className="text-xs sm:text-sm text-[#806F63] mt-1">
          Quản lý thông tin cửa hàng, cài đặt thông báo và cấu hình hệ thống.
        </p>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Đã lưu cài đặt thành công!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* SHOP INFO */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-4">
          <h2 className="text-lg font-black text-[#241A14] flex items-center gap-2 pb-3 border-b border-[#E8E0D7]">
            <Store className="w-5 h-5 text-[#6F4E37]" /> Thông tin thương hiệu
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#806F63]">Tên thương hiệu</label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#806F63]">Khẩu hiệu (Tagline)</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#806F63]">Hotline liên hệ</label>
              <input
                type="text"
                value={hotline}
                onChange={(e) => setHotline(e.target.value)}
                className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#806F63]">Địa chỉ quán</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
              />
            </div>
          </div>
        </div>

        {/* SECURITY & REALTIME */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-4">
          <h2 className="text-lg font-black text-[#241A14] flex items-center gap-2 pb-3 border-b border-[#E8E0D7]">
            <Lock className="w-5 h-5 text-[#6F4E37]" /> Cấu hình Supabase PostgreSQL
          </h2>

          <div className="p-4 bg-[#F8F5F0] rounded-2xl border border-[#E8E0D7] space-y-2 text-xs text-[#806F63]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#241A14]">Realtime Orders Channel:</span>
              <span className="text-[#2E8B57] font-bold">ON (Active)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#241A14]">Row Level Security (RLS):</span>
              <span className="text-[#2E8B57] font-bold">Enabled</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-8 py-3.5 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-sm rounded-2xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Lưu cài đặt</span>
        </button>
      </form>
    </div>
  );
};
