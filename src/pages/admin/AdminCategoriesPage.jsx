import React, { useEffect, useState } from 'react';
import { Plus, FolderTree, Loader2 } from 'lucide-react';
import { fetchCategories, createCategory } from '../../services/coffeeService';

export const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [adding, setAdding] = useState(false);

  const loadCatData = async () => {
    setLoading(true);
    try {
      const data = await fetchCategories();
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      const computedSlug = slug.trim() || name.toLowerCase().replace(/\s+/g, '-');
      await createCategory({
        name: name.trim(),
        slug: computedSlug,
        display_order: categories.length + 1,
      });
      setName('');
      setSlug('');
      await loadCatData();
    } catch (err) {
      console.error('Category create error:', err);
      alert('Không thể thêm danh mục mới!');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241A14]">
          Quản Lý Danh Mục Món
        </h1>
        <p className="text-xs sm:text-sm text-[#806F63] mt-1">
          Phân loại các dòng sản phẩm cà phê, trà trái cây và món ăn kèm.
        </p>
      </div>

      {/* CREATE FORM */}
      <div className="bg-white p-5 rounded-2xl border border-[#806F63]/15 shadow-xs">
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="text-xs font-bold text-[#241A14] uppercase tracking-wider block mb-1">
              Tên Danh Mục (*)
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Cà Phê Ủ Lạnh"
              className="w-full p-3 bg-[#F8F5F0] border border-stone-200 rounded-xl text-sm font-semibold text-[#241A14]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#241A14] uppercase tracking-wider block mb-1">
              Slug (Đường dẫn ngắt)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="ca-phe-u-lanh"
              className="w-full p-3 bg-[#F8F5F0] border border-stone-200 rounded-xl text-sm text-[#241A14]"
            />
          </div>

          <button
            type="submit"
            disabled={adding}
            className="w-full py-3 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>Thêm Danh Mục</span>
          </button>
        </form>
      </div>

      {/* CATEGORIES LIST */}
      <div className="bg-white rounded-3xl border border-[#806F63]/15 shadow-sm p-6 space-y-4">
        <h3 className="font-extrabold text-base text-[#241A14]">Danh Sách Danh Mục Hiện Tại</h3>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-stone-200 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 bg-[#F8F5F0] rounded-2xl border border-stone-200 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#6F4E37] text-white flex items-center justify-center shrink-0 font-bold">
                    <FolderTree className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-extrabold text-sm text-[#241A14] block">{cat.name}</span>
                    <span className="text-[11px] text-[#806F63]">/{cat.slug}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
