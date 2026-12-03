import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Coffee, Search, RefreshCw, AlertCircle, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import adminService from '../../services/adminService.js';
import ProductPrice from '../../components/product/ProductPrice.jsx';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category_id: '',
    price: '',
    original_price: '',
    is_bestseller: false,
    is_new: false,
    description: '',
    image_url: '',
    status: 'ACTIVE',
  });
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories for dropdown
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await adminService.getCategories({ status: 'ALL' });
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh mục:', err);
      }
    }
    loadCategories();
  }, []);

  const fetchProducts = async (currentPage = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getProducts({
        page: currentPage,
        limit: 15,
        search,
        category_id: selectedCategory || undefined,
        status: selectedStatus,
      });

      if (res.success && res.data) {
        setProducts(res.data.items || []);
        setTotalItems(res.data.total || 0);
        setTotalPages(res.data.total_pages || 1);
        setPage(res.data.page || 1);
      } else {
        setError(res.error?.message || 'Không thể tải danh sách sản phẩm.');
      }
    } catch (err) {
      setError('Lỗi kết nối khi tải danh sách sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, [search, selectedCategory, selectedStatus]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchProducts(newPage);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      name: '',
      category_id: categories.length > 0 ? categories[0].id : '',
      price: '',
      original_price: '',
      is_bestseller: false,
      is_new: false,
      description: '',
      image_url: '',
      status: 'ACTIVE',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setForm({
      name: prod.name,
      category_id: prod.category_id || (prod.category?.id || ''),
      price: prod.price,
      original_price: prod.original_price || '',
      is_bestseller: Boolean(prod.is_bestseller),
      is_new: Boolean(prod.is_new),
      description: prod.description || '',
      image_url: prod.image_url || '',
      status: prod.status || 'ACTIVE',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!form.name.trim()) {
      setFormError('Vui lòng nhập tên sản phẩm.');
      return;
    }
    if (!form.category_id) {
      setFormError('Vui lòng chọn danh mục.');
      return;
    }
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) {
      setFormError('Vui lòng nhập giá hợp lệ (> 0).');
      return;
    }
    if (form.original_price && Number(form.original_price) <= Number(form.price)) {
      setFormError('Giá gốc khuyến mãi phải lớn hơn giá bán hiện tại.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        category_id: Number(form.category_id),
        price: form.price,
        original_price: form.original_price ? form.original_price : null,
        is_bestseller: Boolean(form.is_bestseller),
        is_new: Boolean(form.is_new),
        description: form.description.trim(),
        image_url: form.image_url.trim(),
        status: form.status,
      };

      if (editingProduct) {
        const res = await adminService.updateProduct(editingProduct.id, payload);
        if (res.success) {
          setActionMsg({ type: 'success', text: `Cập nhật sản phẩm "${form.name}" thành công!` });
          setIsModalOpen(false);
          await fetchProducts(page);
        } else {
          setFormError(res.error?.message || 'Lỗi cập nhật sản phẩm.');
        }
      } else {
        const res = await adminService.createProduct(payload);
        if (res.success) {
          setActionMsg({ type: 'success', text: `Tạo sản phẩm mới "${form.name}" thành công!` });
          setIsModalOpen(false);
          await fetchProducts(1);
        } else {
          setFormError(res.error?.message || 'Lỗi tạo sản phẩm.');
        }
      }
    } catch (err) {
      setFormError('Lỗi kết nối máy chủ.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (prod) => {
    if (!window.confirm(`Bạn có chắc chắn muốn ngừng phục vụ/vô hiệu hóa sản phẩm "${prod.name}"?`)) return;

    try {
      const res = await adminService.deleteProduct(prod.id);
      if (res.success) {
        setActionMsg({ type: 'success', text: `Sản phẩm "${prod.name}" đã được chuyển sang INACTIVE.` });
        await fetchProducts(page);
      } else {
        setActionMsg({ type: 'error', text: res.error?.message || 'Không thể vô hiệu hóa sản phẩm.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Lỗi mạng khi cập nhật sản phẩm.' });
    }
  };

  return (
    <div className="admin-products-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">
            <Coffee size={24} /> Quản lý Sản phẩm
          </h1>
          <p className="admin-page-subtitle">Quản lý thực đơn đồ uống và giá bán</p>
        </div>

        <button className="btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Thêm sản phẩm mới
        </button>
      </div>

      {actionMsg && (
        <div className={`admin-alert alert-${actionMsg.type}`}>
          {actionMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {actionMsg.text}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="admin-filter-bar">
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Tìm kiếm theo tên sản phẩm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          className="filter-select"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">Hoạt động (ACTIVE)</option>
          <option value="INACTIVE">Tạm ngưng (INACTIVE)</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading-screen">
          <RefreshCw size={24} className="spin-icon" />
          <p>Đang tải sản phẩm...</p>
        </div>
      ) : error ? (
        <div className="admin-error-card">
          <AlertCircle size={40} className="error-icon" />
          <p>{error}</p>
          <button className="btn-primary btn-sm" onClick={() => fetchProducts(1)}>Thử lại</button>
        </div>
      ) : products.length === 0 ? (
        <div className="admin-empty-card">
          <Coffee size={48} className="empty-icon" />
          <p>Không tìm thấy sản phẩm nào.</p>
          <button className="btn-primary btn-sm" onClick={openCreateModal}>Thêm sản phẩm đầu tiên</button>
        </div>
      ) : (
        <>
          <div className="admin-table-card">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Hình ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá tiền</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td className="code-cell">#{prod.id}</td>
                    <td>
                      <img
                        src={prod.image_url || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=80&q=80'}
                        alt={prod.name}
                        className="admin-product-thumb"
                      />
                    </td>
                    <td>
                      <strong>{prod.name}</strong>
                      {prod.description && <span className="table-sub-desc">{prod.description}</span>}
                    </td>
                    <td>
                      <span className="category-tag">{prod.category?.name || '—'}</span>
                    </td>
                    <td>
                      <ProductPrice price={prod.price} originalPrice={prod.original_price} className="price-bold" />
                    </td>
                    <td>
                      <span className={`status-badge ${prod.status === 'ACTIVE' ? 'status-confirmed' : 'status-cancelled'}`}>
                        {prod.status === 'ACTIVE' ? 'Đang bán' : 'Tạm ngưng'}
                      </span>
                    </td>
                    <td>
                      <div className="table-action-btns">
                        <button className="action-btn edit-btn" onClick={() => openEditModal(prod)} title="Sửa">
                          <Edit2 size={16} /> Sửa
                        </button>
                        <button className="action-btn delete-btn" onClick={() => handleDelete(prod)} title="Ngừng bán">
                          <Trash2 size={16} /> Ẩn
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="admin-pagination">
            <span className="pagination-info">
              Hiển thị {products.length} trên tổng số {totalItems} sản phẩm
            </span>

            <div className="pagination-buttons">
              <button
                className="btn-secondary btn-sm"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft size={16} /> Trước
              </button>
              <span className="page-indicator">Trang {page} / {totalPages}</span>
              <button
                className="btn-secondary btn-sm"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
              >
                Sau <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card modal-lg">
            <h2 className="modal-title">
              {editingProduct ? 'Sửa thông tin sản phẩm' : 'Thêm sản phẩm mới'}
            </h2>

            <form onSubmit={handleFormSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Tên sản phẩm <span className="required-mark">*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ví dụ: Cà phê Muối"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Danh mục <span className="required-mark">*</span></label>
                  <select
                    className="form-input"
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Giá bán (VNĐ) <span className="required-mark">*</span></label>
                  <input
                    type="number"
                    step="1000"
                    className="form-input"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="45000"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Giá gốc trước giảm (VNĐ)</label>
                  <input
                    type="number"
                    step="1000"
                    className="form-input"
                    value={form.original_price}
                    onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                    placeholder="Để trống nếu không khuyến mãi"
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Trạng thái bán</label>
                  <select
                    className="form-input"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="ACTIVE">Đang phục vụ (ACTIVE)</option>
                    <option value="INACTIVE">Tạm ngưng phục vụ (INACTIVE)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Nhãn nổi bật</label>
                  <div className="admin-checkbox-row">
                    <label className="filter-checkbox-item">
                      <input
                        type="checkbox"
                        checked={form.is_bestseller}
                        onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
                      />
                      <span>Bán chạy</span>
                    </label>
                    <label className="filter-checkbox-item">
                      <input
                        type="checkbox"
                        checked={form.is_new}
                        onChange={(e) => setForm({ ...form, is_new: e.target.checked })}
                      />
                      <span>Sản phẩm mới</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">URL Hình ảnh</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả sản phẩm</label>
                <textarea
                  className="form-input form-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Mô tả thành phần, hương vị đồ uống..."
                  rows={3}
                />
              </div>

              {formError && (
                <div className="admin-form-error">
                  <AlertCircle size={16} /> {formError}
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)} disabled={submitting}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Đang lưu...' : (editingProduct ? 'Cập nhật' : 'Tạo sản phẩm')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
