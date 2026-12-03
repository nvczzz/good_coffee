import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Image as ImageIcon, Search, Check, X, Loader2, AlertCircle } from 'lucide-react';
import { fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct, uploadProductImage } from '../../services/coffeeService';
import { formatCurrency } from '../../lib/utils';

export const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 35000,
    category_id: '',
    image_url: '',
    is_available: true,
    is_featured: false,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(prodRes || []);
      setCategories(catRes || []);
      if (catRes && catRes.length > 0) {
        setFormData((prev) => ({ ...prev, category_id: catRes[0].id }));
      }
    } catch (err) {
      console.error('Error loading products list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: 35000,
      category_id: categories.length > 0 ? categories[0].id : '',
      image_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800',
      is_available: true,
      is_featured: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      category_id: product.category_id || (categories.length > 0 ? categories[0].id : ''),
      image_url: product.image_url || '',
      is_available: product.is_available ?? true,
      is_featured: product.is_featured ?? false,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadProductImage(file);
      setFormData((prev) => ({ ...prev, image_url: url }));
    } catch (err) {
      console.error('Image upload failed:', err);
      alert('Upload ảnh thất bại! Vui lòng thử lại.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.price <= 0) {
      alert('Vui lòng điền đúng tên sản phẩm và giá hợp lệ!');
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          ...formData,
          price: Number(formData.price),
        });
      } else {
        await createProduct({
          ...formData,
          price: Number(formData.price),
        });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Save product error:', err);
      alert('Không thể lưu sản phẩm. Vui lòng kiểm tra lại!');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa món "${product.name}" khỏi menu?`)) {
      try {
        await deleteProduct(product.id);
        await loadData();
      } catch (err) {
        console.error('Delete error:', err);
        alert('Xóa sản phẩm thất bại!');
      }
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Header & Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#241A14]">
            Quản Lý Sản Phẩm
          </h1>
          <p className="text-xs sm:text-sm text-[#806F63] mt-1">
            Danh sách cà phê Brewly kết nối trực tiếp với Supabase.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          id="admin-add-product-btn"
          className="px-6 py-3.5 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Thêm món</span>
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E0D7] shadow-xs">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên món..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm text-[#241A14]"
          />
        </div>
      </div>

      {/* PRODUCTS TABLE */}
      <div className="bg-white rounded-3xl border border-[#E8E0D7] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-16 bg-stone-200 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-stone-500 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-stone-400" />
            <p className="font-semibold text-sm">Chưa có sản phẩm nào phù hợp.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F8F5F0] border-b border-[#E8E0D7] text-[#806F63] uppercase text-[11px] font-bold">
                  <th className="py-3 px-4">Hình ảnh</th>
                  <th className="py-3 px-4">Tên món</th>
                  <th className="py-3 px-4">Giá</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E0D7]/60">
                {filteredProducts.map((prod) => {
                  const catName = categories.find((c) => String(c.id) === String(prod.category_id))?.name || 'Cà Phê';
                  return (
                    <tr key={prod.id} className="hover:bg-[#F8F5F0]/50 transition-colors">
                      <td className="py-3 px-4">
                        <img
                          src={prod.image_url || 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800'}
                          alt={prod.name}
                          className="w-12 h-12 rounded-xl object-cover border border-[#E8E0D7] bg-[#F8F5F0]"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-black text-[#241A14] block">{prod.name}</span>
                        <span className="text-xs text-[#806F63] line-clamp-1">
                          {prod.description || 'Chưa có mô tả'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-black text-[#6F4E37]">
                        {formatCurrency(prod.price)}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[#806F63]">
                        {catName}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            prod.is_available
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border border-rose-300'
                          }`}
                        >
                          {prod.is_available ? 'Còn hàng' : 'Tạm hết'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(prod)}
                            className="p-2 rounded-xl bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                            title="Sửa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(prod)}
                            className="p-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E0D7] shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E0D7] pb-3">
              <h2 className="text-xl font-black text-[#241A14]">
                {editingProduct ? 'Sửa món' : 'Thêm món mới'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                  Tên món (*)
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: Cold Brew"
                  className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                  Mô tả
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả hương vị..."
                  className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm text-[#241A14]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                  Giá (*)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-black text-[#6F4E37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                  Danh mục (*)
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full p-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* IMAGE UPLOAD */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#241A14] uppercase tracking-wider block">
                  Ảnh
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F8F5F0] border border-[#E8E0D7] shrink-0">
                    {formData.image_url ? (
                      <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-400">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="text-xs text-stone-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#6F4E37] file:text-white"
                    />
                    {uploadingImage && (
                      <span className="text-xs text-amber-800 font-semibold flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Đang tải ảnh...
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* TOGGLES: TRẠNG THÁI & BEST SELLER */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <label className="flex items-center gap-2 bg-[#F8F5F0] p-3 rounded-xl cursor-pointer border border-[#E8E0D7]">
                  <input
                    type="checkbox"
                    checked={formData.is_available}
                    onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                    className="w-4 h-4 text-[#6F4E37] rounded-sm"
                  />
                  <span className="text-xs font-bold text-[#241A14]">Trạng thái: Còn hàng</span>
                </label>

                <label className="flex items-center gap-2 bg-[#F8F5F0] p-3 rounded-xl cursor-pointer border border-[#E8E0D7]">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 text-[#6F4E37] rounded-sm"
                  />
                  <span className="text-xs font-bold text-[#241A14]">Best Seller</span>
                </label>
              </div>

              {/* MODAL ACTION BUTTONS: HỦY / LƯU SẢN PHẨM */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E8E0D7]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#E8E0D7] text-xs font-bold text-[#806F63] hover:bg-[#F8F5F0]"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-6 py-2.5 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <span>Lưu sản phẩm</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
