import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, DollarSign, Clock, MapPin, TrendingUp, Eye, Coffee } from 'lucide-react';
import { fetchOrders, fetchTables, fetchProducts } from '../../services/coffeeService';
import { formatCurrency, formatDate, ORDER_STATUS_MAP } from '../../lib/utils';

export const AdminDashboardPage = () => {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardMetrics() {
      try {
        const [ordersRes, tablesRes, productsRes] = await Promise.all([
          fetchOrders(),
          fetchTables(),
          fetchProducts(),
        ]);
        setOrders(ordersRes || []);
        setTables(tablesRes || []);
        setProducts(productsRes || []);
      } catch (err) {
        console.error('Error loading dashboard analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardMetrics();
  }, []);

  // Compute metrics dynamically from database records
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.created_at && o.created_at.slice(0, 10) === todayStr);

  const todayRevenue = todayOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const totalRevenueAllTime = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const processingCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing'
  ).length;

  const occupiedTablesCount = tables.filter((t) => t.status === 'occupied').length;

  return (
    <div className="space-y-8 pb-12">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241A14]">
          Tổng Quan Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-[#806F63] mt-1">
          Số liệu thống kê thực tế từ cơ sở dữ liệu Supabase PostgreSQL.
        </p>
      </div>

      {/* STAT CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#806F63] block">Doanh Thu Hôm Nay</span>
            <span className="text-2xl font-black text-[#6F4E37] mt-1 block">
              {loading ? '...' : formatCurrency(todayRevenue)}
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
              Tổng tất cả: {formatCurrency(totalRevenueAllTime)}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#806F63] block">Đơn Hàng Hôm Nay</span>
            <span className="text-2xl font-black text-[#241A14] mt-1 block">
              {loading ? '...' : todayOrders.length} đơn
            </span>
            <span className="text-[11px] text-stone-500 font-semibold mt-1 block">
              Tổng lịch sử: {orders.length} đơn
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#806F63] block">Đơn Đang Xử Lý</span>
            <span className="text-2xl font-black text-amber-700 mt-1 block">
              {loading ? '...' : processingCount} đơn
            </span>
            <span className="text-[11px] text-amber-800 font-semibold mt-1 block">
              Cần Barista pha chế
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#806F63] block">Bàn Đang Có Khách</span>
            <span className="text-2xl font-black text-[#241A14] mt-1 block">
              {loading ? '...' : `${occupiedTablesCount} / ${tables.length}`}
            </span>
            <span className="text-[11px] text-[#806F63] font-semibold mt-1 block">
              Tỷ lệ lấp đầy: {tables.length ? Math.round((occupiedTablesCount / tables.length) * 100) : 0}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
            <MapPin className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* RECENT ORDERS & TOP PRODUCTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#806F63]/15 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="text-lg font-extrabold text-[#241A14]">Đơn Hàng Mới Nhất</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#6F4E37] hover:underline">
              Quản lý tất cả đơn →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-12 bg-stone-200 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <p className="text-xs text-stone-500 py-6 text-center">Chưa có đơn hàng nào trong hệ thống.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-[#806F63] uppercase text-[11px]">
                    <th className="py-2.5 px-2">Bàn</th>
                    <th className="py-2.5 px-2">Người đặt</th>
                    <th className="py-2.5 px-2">Tổng tiền</th>
                    <th className="py-2.5 px-2">Trạng thái</th>
                    <th className="py-2.5 px-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orders.slice(0, 5).map((order) => {
                    const statusObj = ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.pending;
                    return (
                      <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                        <td className="py-3 px-2 font-extrabold text-[#241A14]">
                          Bàn {order.table_number}
                        </td>
                        <td className="py-3 px-2 text-[#806F63]">
                          {order.customer_name || 'Khách tại bàn'}
                        </td>
                        <td className="py-3 px-2 font-bold text-[#6F4E37]">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusObj.color}`}>
                            {statusObj.label}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <Link
                            to="/admin/orders"
                            className="p-1.5 rounded-lg bg-[#F8F5F0] hover:bg-[#6F4E37] hover:text-white inline-flex text-stone-600 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Selling Products List */}
        <div className="bg-white p-6 rounded-3xl border border-[#806F63]/15 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="text-lg font-extrabold text-[#241A14]">Sản Phẩm Trong Thực Đơn</h2>
            <Link to="/admin/products" className="text-xs font-bold text-[#6F4E37] hover:underline">
              Quản lý món →
            </Link>
          </div>

          <div className="space-y-3">
            {products.slice(0, 6).map((product) => (
              <div key={product.id} className="flex items-center justify-between p-2.5 bg-[#F8F5F0] rounded-xl">
                <div className="flex items-center gap-3">
                  <img
                    src={product.image_url || 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800'}
                    alt={product.name}
                    className="w-10 h-10 rounded-lg object-cover bg-stone-200"
                  />
                  <div>
                    <span className="font-bold text-xs text-[#241A14] block leading-tight">
                      {product.name}
                    </span>
                    <span className="text-[11px] text-[#6F4E37] font-extrabold">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    product.is_available ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {product.is_available ? 'Còn hàng' : 'Hết hàng'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
