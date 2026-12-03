import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Coffee, ArrowRight, RefreshCw, ShoppingBag } from 'lucide-react';
import { fetchOrders } from '../../services/coffeeService';
import { formatCurrency, formatDate, ORDER_STATUS_MAP } from '../../lib/utils';

export const OrderHistoryPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const historyIds = JSON.parse(localStorage.getItem('my_coffee_orders_history') || '[]');
      const allOrders = await fetchOrders();

      let userOrders = [];
      if (historyIds.length > 0) {
        userOrders = allOrders.filter((o) => historyIds.includes(o.id));
      } else {
        // If local storage is empty, show recent orders for demo convenience
        userOrders = allOrders.slice(0, 5);
      }

      setOrders(userOrders);
    } catch (err) {
      console.error('Error fetching order history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#241A14] tracking-tight">
            Đơn Hàng Của Tôi
          </h1>
          <p className="text-xs sm:text-sm text-[#806F63] mt-1">
            Theo dõi trạng thái và lịch sử thưởng thức cà phê tại Brewly.
          </p>
        </div>

        <button
          onClick={loadHistory}
          className="text-xs text-[#806F63] hover:text-[#241A14] flex items-center gap-1.5 bg-white px-3.5 py-2 rounded-xl border border-[#E8E0D7] shadow-xs cursor-pointer font-bold"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Làm mới
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-40 bg-[#E8E0D7]/40 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center space-y-4 border border-[#E8E0D7] shadow-xs">
          <Clock className="w-12 h-12 mx-auto text-[#806F63]" />
          <h3 className="text-xl font-black text-[#241A14]">Bạn chưa có đơn hàng nào</h3>
          <p className="text-xs text-[#806F63]">
            Hãy chọn món cà phê yêu thích từ thực đơn Brewly và trải nghiệm ngay!
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#6F4E37] text-white text-xs font-extrabold rounded-2xl hover:bg-[#4A3022]"
          >
            <Coffee className="w-4 h-4" /> Khám phá Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusObj = ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.pending;
            const formattedOrderId = `#ORD${String(order.id).slice(-6).toUpperCase()}`;

            return (
              <div
                key={order.id}
                className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E8E0D7] shadow-xs hover:border-[#6F4E37]/30 transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E0D7] pb-3 gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-[#241A14] text-base">{formattedOrderId}</span>
                    <span className="text-xs text-[#806F63]">· Bàn số {order.table_number}</span>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold w-fit ${statusObj.color}`}
                  >
                    {statusObj.label}
                  </span>
                </div>

                {/* Items Summary & Total */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-[#806F63]">
                      Thời gian: {formatDate(order.created_at)}
                    </span>
                    <div className="text-sm font-bold text-[#241A14]">
                      {order.items && order.items.length > 0
                        ? order.items.map((i) => `${i.quantity}x ${i.product_name}`).join(', ')
                        : 'Chi tiết sản phẩm'}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div>
                      <span className="text-[11px] text-[#806F63] block">Tổng tiền</span>
                      <span className="text-lg font-black text-[#6F4E37]">
                        {formatCurrency(order.total)}
                      </span>
                    </div>

                    <button
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="px-4 py-2.5 bg-[#F8F5F0] hover:bg-[#6F4E37] text-[#6F4E37] hover:text-white font-extrabold text-xs rounded-xl border border-[#E8E0D7] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>Xem chi tiết</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
