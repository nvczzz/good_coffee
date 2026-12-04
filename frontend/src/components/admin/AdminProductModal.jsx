import React from 'react';
import { AlertCircle } from 'lucide-react';

// Modal tạo mới hoặc chỉnh sửa thông tin sản phẩm trong trang Quản trị
export default function AdminProductModal({
  isOpen,
  onClose,
  editingProduct,
  form,
  setForm,
  categories,
  formError,
  submitting,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal-card modal-lg">
        <h2 className="modal-title">
          {editingProduct ? 'Sửa thông tin sản phẩm' : 'Thêm sản phẩm mới'}
        </h2>

        <form onSubmit={onSubmit}>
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
            <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Đang lưu...' : (editingProduct ? 'Cập nhật' : 'Tạo sản phẩm')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
