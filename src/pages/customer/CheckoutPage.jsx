import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { MapPin, Coffee, CheckCircle, AlertCircle, ArrowLeft, Loader2, User, Phone, FileText } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { fetchTables, createOrder } from '../../services/coffeeService';
import { formatCurrency } from '../../lib/utils';

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tableParamFromUrl = searchParams.get('table');

  const { cart, cartSubtotal, clearCart } = useCart();

  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [isChangingTable, setIsChangingTable] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');

  const [loadingTables, setLoadingTables] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const isTableLockedByQR = Boolean(tableParamFromUrl);

  useEffect(() => {
    async function loadTableList() {
      try {
        const tableList = await fetchTables();
        setTables(tableList || []);

        if (tableParamFromUrl) {
          setSelectedTable(tableParamFromUrl);
        } else if (tableList.length > 0) {
          setSelectedTable(tableList[0].table_number);
        } else {
          setSelectedTable(5); // Default Table 5 per prompt spec
        }
      } catch (err) {
        console.error('Error loading tables:', err);
        setSelectedTable(5);
      } finally {
        setLoadingTables(false);
      }
    }
    loadTableList();
  }, [tableParamFromUrl]);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white p-8 rounded-3xl border border-[#E8E0D7] text-center space-y-4 shadow-xs">
        <AlertCircle className="w-12 h-12 text-[#6F4E37] mx-auto" />
        <h2 className="text-xl font-black text-[#241A14]">Giỏ hàng trống</h2>
        <p className="text-xs text-[#806F63]">Vui lòng thêm cà phê vào giỏ trước khi thực hiện đặt hàng.</p>
        <Link
          to="/menu"
          className="inline-block px-6 py-3 bg-[#6F4E37] text-white font-extrabold text-xs rounded-2xl hover:bg-[#4A3022]"
        >
          Quay lại Menu
        </Link>
      </div>
    );
  }

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedTable) {
      setSubmitError('Vui lòng chọn bàn phục vụ!');
      return;
    }

    setSubmitting(true);
    try {
      // Find matching table ID
      const matchingTableObj = tables.find((t) => String(t.table_number) === String(selectedTable));
      const tableId = matchingTableObj ? matchingTableObj.id : null;

      // Create Order
      const newOrder = await createOrder({
        tableId,
        tableNumber: selectedTable,
        customerName: customerName.trim() || `Khách bàn ${selectedTable}`,
        customerPhone: customerPhone.trim(),
        note: note.trim(),
        cartItems: cart,
      });

      // Save created order ID in customer local history
      const history = JSON.parse(localStorage.getItem('my_coffee_orders_history') || '[]');
      if (!history.includes(newOrder.id)) {
        history.unshift(newOrder.id);
        localStorage.setItem('my_coffee_orders_history', JSON.stringify(history));
      }

      // Clear cart
      clearCart();

      // Redirect to Order Tracking Page
      navigate(`/orders/${newOrder.id}`);
    } catch (err) {
      console.error('Order creation error:', err);
      setSubmitError(err.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      {/* Back button */}
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6F4E37] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Quay lại giỏ hàng
      </Link>

      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-[#E8E0D7] shadow-xs space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#241A14]">
            Xác Nhận Đặt Hàng
          </h1>
          <p className="text-xs sm:text-sm text-[#806F63] mt-1">
            Kiểm tra thông tin vị trí bàn và chi tiết đơn hàng trước khi gửi tới Barista.
          </p>
        </div>

        {submitError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs sm:text-sm font-semibold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleConfirmOrder} className="space-y-8">
          {/* SECTION 1: THÔNG TIN BÀN */}
          <div className="bg-[#F8F5F0] p-6 rounded-3xl border border-[#E8E0D7] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#241A14] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#6F4E37]" />
                <span>Thông tin bàn</span>
              </h2>

              {!isChangingTable && (
                <button
                  type="button"
                  onClick={() => setIsChangingTable(true)}
                  className="px-4 py-1.5 rounded-xl border border-[#E8E0D7] bg-white text-xs font-bold text-[#6F4E37] hover:bg-[#E8E0D7] cursor-pointer"
                >
                  Thay đổi
                </button>
              )}
            </div>

            {!isChangingTable ? (
              <div className="p-4 bg-white rounded-2xl border border-[#E8E0D7] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#6F4E37] text-white font-black flex items-center justify-center text-xl shadow-xs">
                    {selectedTable}
                  </div>
                  <div>
                    <span className="font-black text-[#241A14] text-lg block">Bàn số {selectedTable}</span>
                    <span className="text-xs text-[#806F63]">
                      {isTableLockedByQR ? 'Tự động nhận diện từ mã QR' : 'Đã chọn bàn phục vụ'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <select
                  id="select-table-number"
                  value={selectedTable}
                  onChange={(e) => {
                    setSelectedTable(e.target.value);
                    setIsChangingTable(false);
                  }}
                  className="w-full p-3.5 bg-white border border-[#E8E0D7] rounded-2xl text-sm font-bold text-[#241A14] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
                >
                  <option value="">-- Chọn bàn của bạn --</option>
                  {tables.map((t) => (
                    <option key={t.id} value={t.table_number}>
                      Bàn số {t.table_number} ({t.status === 'occupied' ? 'Đang dùng' : 'Trống'})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsChangingTable(false)}
                  className="text-xs text-[#806F63] underline"
                >
                  Đóng chọn bàn
                </button>
              </div>
            )}
          </div>

          {/* SECTION 2: ORDER SUMMARY */}
          <div className="space-y-3">
            <h2 className="text-base font-black text-[#241A14] uppercase tracking-wider">
              Chi tiết các món ({cart.length})
            </h2>

            <div className="bg-[#F8F5F0] p-5 rounded-3xl border border-[#E8E0D7] space-y-3">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex items-center justify-between text-sm py-1.5 border-b border-[#E8E0D7]/60 last:border-0">
                  <div>
                    <span className="font-extrabold text-[#241A14] block">
                      {item.name}
                    </span>
                    <span className="text-xs text-[#806F63]">
                      Size {item.size} {item.toppings && item.toppings.length > 0 && `· ${item.toppings.map((t) => t.name).join(', ')}`}
                    </span>
                  </div>
                  <span className="font-black text-[#6F4E37]">
                    {formatCurrency(item.unit_price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 3: NOTE TEXTAREA */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
              Ghi chú cho Barista
            </label>
            <textarea
              id="checkout-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: ít đá, không đường, thêm đá riêng..."
              className="w-full p-4 bg-[#F8F5F0] border border-[#E8E0D7] rounded-2xl text-sm text-[#241A14] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]"
            />
          </div>

          {/* SECTION 4: TOTAL & PRIMARY CTA */}
          <div className="pt-6 border-t border-[#E8E0D7] space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-base font-black text-[#241A14]">Tổng cộng</span>
              <span className="text-3xl font-black text-[#6F4E37]">
                {formatCurrency(cartSubtotal)}
              </span>
            </div>

            <button
              type="submit"
              id="confirm-checkout-btn"
              disabled={submitting}
              className="w-full py-4.5 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-black text-base rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 min-h-[54px] cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Đang xử lý đơn hàng...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Xác nhận đặt hàng</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
