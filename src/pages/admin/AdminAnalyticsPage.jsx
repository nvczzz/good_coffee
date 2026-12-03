import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, DollarSign, ShoppingCart } from 'lucide-react';
import { fetchOrders } from '../../services/coffeeService';
import { formatCurrency, ORDER_STATUS_MAP } from '../../lib/utils';

export const AdminAnalyticsPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchOrders();
        setOrders(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Compute daily revenue for last 7 days
  const getLast7DaysData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
      const revenue = orders
        .filter((o) => o.created_at && o.created_at.slice(0, 10) === dateStr && o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total || 0), 0);
      const count = orders.filter(
        (o) => o.created_at && o.created_at.slice(0, 10) === dateStr
      ).length;
      days.push({ dateStr, label, revenue, count });
    }
    return days;
  };

  const chartData = getLast7DaysData();
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const statusBreakdown = Object.entries(ORDER_STATUS_MAP).map(([key, val]) => ({
    key,
    label: val.label,
    color: val.color,
    count: orders.filter((o) => o.status === key).length,
  }));

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241A14]">
          Thống Kê Doanh Thu
        </h1>
        <p className="text-xs sm:text-sm text-[#806F63] mt-1">
          Phân tích doanh thu và số lượng đơn hàng 7 ngày gần đây từ cơ sở dữ liệu thực tế.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#806F63] block">Tổng Doanh Thu</span>
              <span className="text-2xl font-black text-[#6F4E37] mt-1 block">
                {loading ? '...' : formatCurrency(totalRevenue)}
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#806F63] block">Tổng Đơn Hàng</span>
              <span className="text-2xl font-black text-[#241A14] mt-1 block">
                {loading ? '...' : orders.length} đơn
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
              <ShoppingCart className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#806F63] block">Giá Trị Đơn TB</span>
              <span className="text-2xl font-black text-[#241A14] mt-1 block">
                {loading ? '...' : formatCurrency(orders.length > 0 ? totalRevenue / orders.length : 0)}
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Bar Chart (Manual CSS Chart) */}
      <div className="bg-white p-6 rounded-3xl border border-[#806F63]/15 shadow-sm space-y-6">
        <h2 className="text-lg font-extrabold text-[#241A14] flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#6F4E37]" />
          Doanh Thu 7 Ngày Gần Đây
        </h2>

        {loading ? (
          <div className="h-48 bg-stone-200 animate-pulse rounded-2xl" />
        ) : (
          <div className="flex items-end gap-3 h-48 sm:h-64 overflow-x-auto pb-2">
            {chartData.map((day) => (
              <div key={day.dateStr} className="flex flex-col items-center gap-2 flex-1 min-w-[60px]">
                <span className="text-[11px] font-bold text-[#6F4E37]">
                  {day.revenue > 0 ? formatCurrency(day.revenue) : ''}
                </span>
                <div className="w-full relative flex items-end" style={{ height: '160px' }}>
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-[#6F4E37] to-amber-500 transition-all duration-500"
                    style={{
                      height: `${Math.max(4, (day.revenue / maxRevenue) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-[10px] text-[#806F63] text-center font-medium">{day.label}</span>
                <span className="text-[10px] text-stone-400">{day.count} đơn</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Orders by Status Breakdown */}
      <div className="bg-white p-6 rounded-3xl border border-[#806F63]/15 shadow-sm space-y-4">
        <h2 className="text-lg font-extrabold text-[#241A14]">Đơn Hàng Theo Trạng Thái</h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {statusBreakdown.map((item) => (
            <div key={item.key} className="p-4 bg-[#F8F5F0] rounded-2xl border border-stone-200 text-center">
              <span className="text-3xl font-black text-[#241A14] block">{item.count}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border mt-2 inline-block ${item.color}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
