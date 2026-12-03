import React, { useEffect, useState } from 'react';
import { ShoppingCart, RefreshCw, Eye, XCircle } from 'lucide-react';
import { fetchOrders, updateOrderStatus } from '../../services/coffeeService';
import { formatCurrency, formatDate, ORDER_STATUS_MAP } from '../../lib/utils';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrdersData = async () => {
    setLoading(true);
    try {
      const data = await fetchOrders();
      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrdersData();

    let subscription = null;
    if (isSupabaseConfigured()) {
      subscription = supabase
        .channel('admin_orders_channel')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'orders' },
          () => {
            loadOrdersData();
          }
        )
        .subscribe();
    }

    return () => {
      if (subscription) supabase.removeChannel(subscription);
    };
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (String(o.id) === String(orderId) ? { ...o, status: newStatus } : o))
      );
      if (selectedOrder && String(selectedOrder.id) === String(orderId)) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      alert('Không thể cập nhật trạng thái đơn hàng!');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === 'all') return true;
    return o.status === filterStatus;
  });

  const TABS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'pending', label: 'Đã đặt' },
    { key: 'preparing', label: 'Đang pha chế' },
    { key: 'ready', label: 'Sẵn sàng' },
    { key: 'completed', label: 'Hoàn thành' },
    { key: 'cancelled', label: 'Đã hủy' },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#241A14]">
            Quản Lý Đơn Hàng
          </h1>
          <p className="text-xs sm:text-sm text-[#806F63] mt-1">
            Theo dõi & cập nhật trạng thái đơn hàng thời gian thực với Supabase Realtime.
          </p>
        </div>

        <button
          onClick={loadOrdersData}
          className="px-4 py-2.5 bg-white border border-[#E8E0D7] hover:bg-[#F8F5F0] text-[#241A14] font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-[#6F4E37]" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* FILTER TABS */}
      <div className="bg-white p-3 rounded-2xl border border-[#E8E0D7] shadow-xs flex items-center gap-2 overflow-x-auto scrollbar-none">
        {TABS.map((tab) => {
          const count =
            tab.key === 'all' ? orders.length : orders.filter((o) => o.status === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                filterStatus === tab.key
                  ? 'bg-[#6F4E37] text-white shadow-xs'
                  : 'bg-[#F8F5F0] text-[#241A14] hover:bg-[#E8E0D7]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.2 rounded-full text-[10px] font-black ${
                  filterStatus === tab.key ? 'bg-amber-300 text-[#241A14]' : 'bg-[#E8E0D7] text-[#241A14]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ORDERS DISPLAY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Orders Table & Cards */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-36 bg-stone-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-[#E8E0D7] text-center space-y-3">
              <ShoppingCart className="w-10 h-10 mx-auto text-[#806F63]" />
              <p className="font-bold text-sm text-[#241A14]">Không có đơn hàng nào ở mục này.</p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const statusObj = ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.pending;
              const isUpdating = updatingId === order.id;
              const formattedOrderId = `#ORD${String(order.id).slice(-6).toUpperCase()}`;

              return (
                <div
                  key={order.id}
                  id={`admin-order-card-${order.id}`}
                  className={`bg-white p-5 rounded-3xl border transition-all shadow-xs space-y-4 ${
                    selectedOrder?.id === order.id
                      ? 'border-[#6F4E37] ring-2 ring-[#6F4E37]/20 shadow-md'
                      : 'border-[#E8E0D7] hover:border-[#6F4E37]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-[#241A14] text-base">
                        {formattedOrderId}
                      </span>
                      <span className="bg-[#6F4E37] text-white font-black text-xs px-2.5 py-0.5 rounded-full">
                        Bàn {order.table_number}
                      </span>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${statusObj.color}`}>
                      {statusObj.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#806F63]">
                    <span>Khách: <strong>{order.customer_name || 'Khách tại bàn'}</strong></span>
                    <span>Thời gian: {formatDate(order.created_at)}</span>
                  </div>

                  {/* Order Quick Items summary */}
                  <div className="p-3.5 bg-[#F8F5F0] rounded-2xl text-xs space-y-1">
                    {order.order_items && order.order_items.length > 0 ? (
                      order.order_items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[#241A14]">
                          <span>{item.quantity}x {item.product_name} ({item.size})</span>
                          <span className="font-extrabold text-[#6F4E37]">{formatCurrency(item.subtotal)}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-[#806F63]">Xem chi tiết đơn hàng...</span>
                    )}
                  </div>

                  {/* Total & Status Transition Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8E0D7]">
                    <div>
                      <span className="text-[11px] text-[#806F63] block font-semibold">Tổng tiền</span>
                      <span className="text-xl font-black text-[#6F4E37]">
                        {formatCurrency(order.total)}
                      </span>
                    </div>

                    {/* Status Action Buttons */}
                    <div className="flex items-center gap-2">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'preparing')}
                          disabled={isUpdating}
                          className="px-4 py-2 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                        >
                          Chuyển: Đang pha chế
                        </button>
                      )}

                      {order.status === 'preparing' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'ready')}
                          disabled={isUpdating}
                          className="px-4 py-2 bg-[#2E8B57] hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                        >
                          Chuyển: Sẵn sàng
                        </button>
                      )}

                      {order.status === 'ready' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'completed')}
                          disabled={isUpdating}
                          className="px-4 py-2 bg-[#4A3022] hover:bg-[#241A14] text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                        >
                          Chuyển: Hoàn thành
                        </button>
                      )}

                      {order.status !== 'completed' && order.status !== 'cancelled' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'cancelled')}
                          disabled={isUpdating}
                          className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                          title="Hủy đơn"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-2 bg-[#F8F5F0] hover:bg-[#E8E0D7] text-[#241A14] font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Order Detail Panel */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-6 h-fit sticky top-24">
          <h2 className="text-lg font-black text-[#241A14] border-b border-[#E8E0D7] pb-3">
            Chi Tiết Đơn Hàng
          </h2>

          {selectedOrder ? (
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 bg-[#F8F5F0] rounded-2xl border border-[#E8E0D7] space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#806F63]">Mã đơn:</span>
                  <span className="font-black text-[#241A14]">#ORD{String(selectedOrder.id).slice(-6).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806F63]">Bàn phục vụ:</span>
                  <span className="font-black text-[#6F4E37]">Bàn số {selectedOrder.table_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806F63]">Khách hàng:</span>
                  <span className="font-bold text-[#241A14]">{selectedOrder.customer_name || 'Khách tại bàn'}</span>
                </div>
                {selectedOrder.note && (
                  <div className="pt-1 text-[#806F63]">
                    <strong>Ghi chú:</strong> {selectedOrder.note}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-[#241A14] uppercase text-[11px] tracking-wider">
                  Món trong đơn
                </h4>
                {selectedOrder.order_items &&
                  selectedOrder.order_items.map((item, idx) => (
                    <div key={idx} className="p-3 bg-[#F8F5F0] rounded-xl flex justify-between border border-[#E8E0D7]">
                      <div>
                        <span className="font-bold text-[#241A14] block">
                          {item.quantity}x {item.product_name} ({item.size})
                        </span>
                        {item.toppings_info && item.toppings_info.length > 0 && (
                          <span className="text-[11px] text-[#806F63]">
                            + {item.toppings_info.map((t) => t.name).join(', ')}
                          </span>
                        )}
                      </div>
                      <span className="font-black text-[#6F4E37]">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
              </div>

              <div className="pt-3 border-t border-[#E8E0D7] flex justify-between items-center text-base font-black">
                <span>TỔNG TIỀN</span>
                <span className="text-xl text-[#6F4E37]">
                  {formatCurrency(selectedOrder.total)}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-[#806F63] space-y-2">
              <Eye className="w-8 h-8 mx-auto" />
              <p className="text-xs">Bấm biểu tượng mắt để xem chi tiết từng đơn hàng.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
