import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Coffee, FolderTree, MapPin, BarChart3, Settings, LogOut, Globe, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const AdminLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navItems = [
    { path: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { path: '/admin/orders', label: 'Đơn hàng', icon: ShoppingCart },
    { path: '/admin/products', label: 'Sản phẩm', icon: Coffee },
    { path: '/admin/categories', label: 'Danh mục', icon: FolderTree },
    { path: '/admin/tables', label: 'Bàn', icon: MapPin },
    { path: '/admin/analytics', label: 'Thống kê', icon: BarChart3 },
    { path: '/admin/settings', label: 'Cài đặt', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5F0] flex flex-col md:flex-row">
      {/* Dark Sidebar */}
      <aside className="w-full md:w-64 bg-[#241A14] text-white shrink-0 p-5 flex flex-col justify-between border-r border-[#4A3022]">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3 border-b border-[#4A3022] pb-4">
            <div className="w-10 h-10 rounded-xl bg-[#6F4E37] flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-white block leading-none">
                Brewly Admin
              </span>
              <span className="text-[11px] text-[#B8895B] font-semibold block mt-1">
                Coffee Management
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#6F4E37] text-white shadow-md'
                        : 'text-stone-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t border-[#4A3022] space-y-2">
          <div className="px-3.5 py-2.5 bg-[#4A3022]/40 rounded-2xl text-[11px] text-stone-300">
            <span className="block font-bold text-amber-200 truncate">
              {user?.email || 'admin@brewly.vn'}
            </span>
            <span className="text-[10px] text-stone-400">Quyền: Quản trị viên</span>
          </div>

          <NavLink
            to="/"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-amber-200 hover:bg-white/10 transition-colors"
          >
            <Globe className="w-4 h-4" />
            <span>Trang Khách Hàng</span>
          </NavLink>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};
