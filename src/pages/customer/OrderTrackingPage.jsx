import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, CheckCircle2, Coffee, Sparkles, MapPin, ArrowLeft, RefreshCw, AlertCircle, Check } from 'lucide-react';
import { fetchOrderById } from '../../services/coffeeService';
import { formatCurrency, formatDate, ORDER_STATUS_MAP } from '../../lib/utils';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export const OrderTrackingPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrder = async () => {
    try {
      const data = await fetchOrderById(id);
      setOrder(data);
    } catch (err) {
      console.error('Error fetching order detail:', err);
      setError('Không tìm thấy thông tin đơn hàng này.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();

    // 1. Supabase Realtime Subscription if configured
    let subscription = null;
    if (isSupabaseConfigured()) {
      subscription = supabase
        .channel(`public:orders:id=eq.${id}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
          (payload) => {
            if (payload.new) {
              setOrder((prev) => (prev ? { ...prev, ...payload.new } : payload.new));
            }
          }
        )
        .subscribe();
    }

    // 2. Window event listener fallback for local storage mode
    const handleCustomStatusUpdate = (e) => {
      if (e.detail && String(e.detail.id) === String(id)) {
        setOrder((prev) => (prev ? { ...prev, ...e.detail } : e.detail));
      }
    };
    window.addEventListener(`order_status_update_${id}`, handleCustomStatusUpdate);

    return () => {
      if (subscription) supabase.removeChannel(subscription);
      window.removeEventListener(`order_status_update_${id}`, handleCustomStatusUpdate);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-6">
        <div className="h-8 bg-stone-200 animate-pulse w-48 rounded-xl" />
        <div className="h-64 bg-stone-200 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white p-8 rounded-3xl border border-rose-200 text-center space-y-4 shadow-xs">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-[#241A14]">{error || 'Đơn hàng không tồn tại'}</h2>
        <Link
          to="/menu"
          className="inline-block px-6 py-2.5 bg-[#6F4E37] text-white font-bold text-xs rounded-2xl hover:bg-[#4A3022]"
        >
          Trở lại Menu
        </Link>
      </div>
    );
  }

  const currentStatusObj = ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.pending;
  const currentStep = currentStatusObj.step;
  const formattedOrderId = `#ORD${String(order.id).slice(-6).toUpperCase()}`;

  const STEPS = [
    { key: 'pending', step: 1, label: 'Đã đặt' },
    { key: 'preparing', step: 2, label: 'Đang pha chế' },
    { key: 'ready', step: 3, label: 'Sẵn sàng' },
    { key: 'completed', step: 4, label: 'Hoàn thành' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6F4E37] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Xem tất cả đơn hàng
        </Link>

        <button
          onClick={loadOrder}
          className="text-xs text-[#806F63] hover:text-[#241A14] flex items-center gap-1 bg-white px-3.5 py-2 rounded-xl border border-[#E8E0D7] shadow-xs cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Cập nhật
        </button>
      </div>

      {/* MAIN ORDER TRACKING CARD */}
      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-8">
        {/* Order ID & Timestamp Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E0D7] pb-6 gap-2">
          <div>
            <span className="text-xs font-bold text-[#806F63] block">MÃ ĐƠN HÀNG</span>
            <span className="text-2xl font-black text-[#241A14] tracking-wide">{formattedOrderId}</span>
          </div>
          <div className="sm:text-right text-xs text-[#806F63]">
            <span className="block font-semibold">Bàn số {order.table_number}</span>
            <span>{formatDate(order.created_at)}</span>
          </div>
        </div>

        {/* ACTIVE STATUS CARD WITH PULSE ANIMATION */}
        {order.status !== 'cancelled' ? (
          <div className="bg-[#F8F5F0] p-6 rounded-3xl border border-[#E8E0D7] text-center space-y-3 relative overflow-hidden">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-[#6F4E37] text-white shadow-xs animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Trạng thái: {currentStatusObj.label}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#241A14]">
              {currentStatusObj.label}
            </h2>

            <p className="text-sm font-medium text-[#806F63] max-w-md mx-auto leading-relaxed">
              {currentStatusObj.description}
            </p>
          </div>
        ) : (
          <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-center text-rose-800 text-sm font-bold">
            ❌ Đơn hàng này đã bị hủy. Vui lòng liên hệ nhân viên nếu có thắc mắc.
          </div>
        )}

        {/* TIMELINE STEPS */}
        {order.status !== 'cancelled' && (
          <div className="py-6 px-2">
            <div className="relative flex items-center justify-between">
              {/* Line Background */}
              <div className="absolute left-4 right-4 top-5 -translate-y-1/2 h-1 bg-[#E8E0D7] z-0" />
              {/* Active Line */}
              <div
                className="absolute left-4 top-5 -translate-y-1/2 h-1 bg-[#6F4E37] z-0 transition-all duration-500"
                style={{
                  width: `${((Math.max(1, currentStep) - 1) / (STEPS.length - 1)) * 90}%`,
                }}
              />

              {/* Step Markers */}
              {STEPS.map((stepItem) => {
                const isPassed = currentStep > stepItem.step;
                const isCurrent = currentStep === stepItem.step;

                return (
                  <div key={stepItem.key} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all duration-300 ${
                        isCurrent
                          ? 'bg-[#6F4E37] text-white ring-4 ring-[#6F4E37]/20 scale-110 shadow-md animate-pulse'
                          : isPassed
                          ? 'bg-[#6F4E37] text-white'
                          : 'bg-[#F8F5F0] text-[#806F63] border border-[#E8E0D7]'
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-5 h-5 stroke-[3]" />
                      ) : isCurrent ? (
                        <Coffee className="w-4 h-4" />
                      ) : (
                        <span>○</span>
                      )}
                    </div>

                    <span
                      className={`text-xs font-extrabold mt-3 text-center ${
                        isCurrent
                          ? 'text-[#6F4E37]'
                          : isPassed
                          ? 'text-[#241A14]'
                          : 'text-[#806F63]'
                      }`}
                    >
                      {stepItem.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ORDER ITEMS SUMMARY */}
        <div className="space-y-4 pt-4 border-t border-[#E8E0D7]">
          <h3 className="text-sm font-extrabold text-[#241A14] uppercase tracking-wider">
            Các món cà phê đã đặt
          </h3>

          <div className="space-y-2.5">
            {order.items &&
              order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-[#F8F5F0] rounded-2xl border border-[#E8E0D7] text-sm"
                >
                  <div>
                    <span className="font-extrabold text-[#241A14]">
                      {item.quantity}x {item.product_name} ({item.size})
                    </span>
                    {item.toppings_info && item.toppings_info.length > 0 && (
                      <span className="text-[#806F63] block text-xs mt-0.5">
                        Topping: {item.toppings_info.map((t) => t.name).join(', ')}
                      </span>
                    )}
                  </div>
                  <span className="font-black text-[#6F4E37]">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
          </div>

          <div className="pt-4 flex justify-between items-center text-lg font-black border-t border-[#E8E0D7]">
            <span className="text-[#241A14]">TỔNG CỘNG</span>
            <span className="text-2xl text-[#6F4E37]">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
