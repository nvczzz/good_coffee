import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, FolderTree, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import adminService from '../../services/adminService.js';

// Trang quản lý danh mục sản phẩm (thêm, sửa, xóa/vô hiệu hóa) cho Admin
export default function AdminCategoriesPage() {
  // State danh sách danh mục, trạng thái tải và thông báo thao tác
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  // State điều khiển modal thêm/sửa danh mục
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', status: 'ACTIVE' });
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Tải toàn bộ danh sách danh mục từ API
  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getCategories({ status: 'ALL' });
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data);
      } else {
        setError(res.error?.message || 'Không thể tải danh sách danh mục.');
      }
    } catch (err) {
      setError('Lỗi kết nối khi tải danh mục.');
    } finally {
      setLoading(false);
    }
  };

  // Tải danh mục khi component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm({ name: '', description: '', status: 'ACTIVE' });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setForm({ name: cat.name, description: cat.description || '', status: cat.status || 'ACTIVE' });
    setFormError(null);
    setIsModalOpen(true);
  };

  // Xử lý validate và gửi form tạo mới hoặc cập nhật danh mục
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!form.name.trim()) {
      setFormError('Vui lòng nhập tên danh mục.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        const res = await adminService.updateCategory(editingCategory.id, {
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
        });
        if (res.success) {
          setActionMsg({ type: 'success', text: `Cập nhật danh mục "${form.name}" thành công!` });
          setIsModalOpen(false);
          await fetchCategories();
        } else {
          setFormError(res.error?.message || 'Lỗi cập nhật danh mục.');
        }
      } else {
        const res = await adminService.createCategory({
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
        });
        if (res.success) {
          setActionMsg({ type: 'success', text: `Tạo danh mục mới "${form.name}" thành công!` });
          setIsModalOpen(false);
          await fetchCategories();
        } else {
          setFormError(res.error?.message || 'Lỗi tạo danh mục.');
        }
      }
    } catch (err) {
      setFormError('Lỗi kết nối máy chủ.');
    } finally {
      setSubmitting(false);
    }
  };

  // Xác nhận và gọi API xóa/vô hiệu hóa danh mục
  const handleDelete = async (cat) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa/vô hiệu hóa danh mục "${cat.name}"?`)) return;

    try {
      const res = await adminService.deleteCategory(cat.id);
      if (res.success) {
        setActionMsg({ type: 'success', text: res.data?.message || 'Thao tác xóa danh mục thành công.' });
        await fetchCategories();
      } else {
        setActionMsg({ type: 'error', text: res.error?.message || 'Không thể xóa danh mục.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Lỗi mạng khi xóa danh mục.' });
    }
  };

  return (
    <div className="admin-categories-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">
            <FolderTree size={24} /> Quản lý Danh mục
          </h1>
          <p className="admin-page-subtitle">Thêm, chỉnh sửa và quản lý nhóm sản phẩm cà phê</p>
        </div>

        <button className="btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Thêm danh mục mới
        </button>
      </div>

      {actionMsg && (
        <div className={`admin-alert alert-${actionMsg.type}`}>
          {actionMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {actionMsg.text}
        </div>
      )}

      {/* Bảng danh sách danh mục hoặc trạng thái tải/lỗi/trống */}
      {loading ? (
        <div className="admin-loading-screen">
          <RefreshCw size={24} className="spin-icon" />
          <p>Đang tải danh mục...</p>
        </div>
      ) : error ? (
        <div className="admin-error-card">
          <AlertCircle size={40} className="error-icon" />
          <p>{error}</p>
          <button className="btn-primary btn-sm" onClick={fetchCategories}>Thử lại</button>
        </div>
      ) : categories.length === 0 ? (
        <div className="admin-empty-card">
          <FolderTree size={48} className="empty-icon" />
          <p>Chưa có danh mục nào.</p>
          <button className="btn-primary btn-sm" onClick={openCreateModal}>Tạo danh mục đầu tiên</button>
        </div>
      ) : (
        <div className="admin-table-card">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên danh mục</th>
                <th>Slug</th>
                <th>Mô tả</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="code-cell">#{cat.id}</td>
                  <td><strong>{cat.name}</strong></td>
                  <td className="code-font">{cat.slug}</td>
                  <td>{cat.description || '—'}</td>
                  <td>
                    <span className={`status-badge ${cat.status === 'ACTIVE' ? 'status-confirmed' : 'status-cancelled'}`}>
                      {cat.status === 'ACTIVE' ? 'Hoạt động' : 'Tạm ngưng'}
                    </span>
                  </td>
                  <td>
                    <div className="table-action-btns">
                      <button className="action-btn edit-btn" onClick={() => openEditModal(cat)} title="Sửa">
                        <Edit2 size={16} /> Sửa
                      </button>
                      <button className="action-btn delete-btn" onClick={() => handleDelete(cat)} title="Xóa">
                        <Trash2 size={16} /> Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal thêm / chỉnh sửa danh mục */}
      {isModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card">
            <h2 className="modal-title">
              {editingCategory ? 'Sửa danh mục' : 'Thêm danh mục mới'}
            </h2>

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label">Tên danh mục <span className="required-mark">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ví dụ: Cà phê Đặc biệt"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả danh mục</label>
                <textarea
                  className="form-input form-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Mô tả ngắn gọn về nhóm sản phẩm này..."
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Trạng thái</label>
                <select
                  className="form-input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="ACTIVE">Hoạt động (ACTIVE)</option>
                  <option value="INACTIVE">Vô hiệu hóa (INACTIVE)</option>
                </select>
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
                  {submitting ? 'Đang lưu...' : (editingCategory ? 'Lưu thay đổi' : 'Tạo danh mục')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
