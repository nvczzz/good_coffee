import React, { useEffect, useState } from 'react';
import { MapPin, Plus, QrCode, ExternalLink, X, Loader2 } from 'lucide-react';
import { fetchTables, createTable, updateTableStatus } from '../../services/coffeeService';

export const AdminTablesPage = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTableNum, setNewTableNum] = useState('');
  const [adding, setAdding] = useState(false);
  const [selectedQrTable, setSelectedQrTable] = useState(null);

  const loadTables = async () => {
    setLoading(true);
    try {
      const data = await fetchTables();
      setTables(data || []);
    } catch (err) {
      console.error('Error fetching tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!newTableNum || Number(newTableNum) <= 0) return;
    setAdding(true);
    try {
      await createTable(newTableNum);
      setNewTableNum('');
      await loadTables();
    } catch (err) {
      console.error('Error adding table:', err);
      alert('Không thể thêm bàn mới!');
    } finally {
      setAdding(false);
    }
  };

  const toggleTableStatus = async (table) => {
    const nextStatus = table.status === 'occupied' ? 'empty' : 'occupied';
    try {
      await updateTableStatus(table.id, nextStatus);
      setTables((prev) =>
        prev.map((t) => (t.id === table.id ? { ...t, status: nextStatus } : t))
      );
    } catch (err) {
      console.error('Status update error:', err);
      alert('Không thể đổi trạng thái bàn!');
    }
  };

  const getQrTargetUrl = (tableNumber) => {
    const origin = window.location.origin;
    return `${origin}/checkout?table=${tableNumber}`;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#241A14]">
            Quản Lý Bàn
          </h1>
          <p className="text-xs sm:text-sm text-[#806F63] mt-1">
            Theo dõi trạng thái phục vụ và mã QR đặt món trực tiếp từng bàn.
          </p>
        </div>

        {/* Add Table CTA Form */}
        <form onSubmit={handleAddTable} className="flex items-center gap-2">
          <input
            type="number"
            min="1"
            required
            value={newTableNum}
            onChange={(e) => setNewTableNum(e.target.value)}
            placeholder="Số bàn mới..."
            className="w-36 p-3 bg-white border border-[#E8E0D7] rounded-2xl text-xs font-bold text-[#241A14]"
          />
          <button
            type="submit"
            disabled={adding}
            className="px-5 py-3 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>+ Thêm bàn</span>
          </button>
        </form>
      </div>

      {/* TABLES VISUAL CARDS GRID */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-40 bg-stone-200 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 lg:grid-cols-5 gap-4">
          {tables.map((table) => {
            const isOccupied = table.status === 'occupied';

            return (
              <div
                key={table.id}
                className={`p-5 rounded-3xl border transition-all shadow-xs flex flex-col justify-between space-y-4 ${
                  isOccupied
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-white border-[#E8E0D7]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-[#6F4E37] text-white font-black text-xl flex items-center justify-center shadow-xs">
                    {table.table_number}
                  </div>

                  <span
                    className={`text-[11px] font-extrabold px-3 py-1 rounded-full border ${
                      isOccupied
                        ? 'bg-amber-200 text-amber-900 border-amber-400'
                        : 'bg-[#2E8B57]/15 text-[#2E8B57] border-[#2E8B57]/30'
                    }`}
                  >
                    {isOccupied ? 'Đang sử dụng' : 'Trống'}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-[#241A14] text-base">Bàn {table.table_number}</h3>
                  <p className="text-xs text-[#806F63] mt-0.5 font-medium">
                    {isOccupied ? 'Đang có khách' : 'Bàn trống sẵn sàng'}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E8E0D7] flex items-center gap-2">
                  <button
                    onClick={() => toggleTableStatus(table)}
                    className="flex-1 py-2 px-2 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-xs font-bold text-[#241A14] hover:bg-[#E8E0D7] transition-colors cursor-pointer"
                  >
                    Đổi trạng thái
                  </button>

                  <button
                    onClick={() => setSelectedQrTable(table)}
                    className="p-2 bg-[#6F4E37] text-white rounded-xl hover:bg-[#4A3022] transition-colors cursor-pointer"
                    title="Mã QR Bàn"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR MODAL */}
      {selectedQrTable && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E0D7] shadow-2xl max-w-sm w-full p-6 text-center space-y-6">
            <div className="flex items-center justify-between border-b border-[#E8E0D7] pb-3">
              <h3 className="font-black text-lg text-[#241A14]">
                Mã QR Bàn {selectedQrTable.table_number}
              </h3>
              <button
                onClick={() => setSelectedQrTable(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 bg-[#F8F5F0] rounded-2xl border border-[#E8E0D7] space-y-4">
              <div className="w-48 h-48 bg-white p-3 rounded-2xl mx-auto border border-[#E8E0D7] shadow-xs flex items-center justify-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    getQrTargetUrl(selectedQrTable.table_number)
                  )}`}
                  alt={`QR Bàn ${selectedQrTable.table_number}`}
                  className="w-full h-full object-contain"
                />
              </div>

              <span className="text-xs font-bold text-[#6F4E37] block">
                Tự động nhận diện Bàn số {selectedQrTable.table_number}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-[#806F63] block">Link đặt hàng trực tiếp:</span>
              <a
                href={getQrTargetUrl(selectedQrTable.table_number)}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-[#6F4E37] hover:underline flex items-center justify-center gap-1 break-all"
              >
                <span>?table={selectedQrTable.table_number}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <button
              onClick={() => setSelectedQrTable(null)}
              className="w-full py-3 bg-[#6F4E37] text-white font-extrabold text-xs rounded-xl hover:bg-[#4A3022]"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
