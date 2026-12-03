import React, { useState } from 'react';
import { User, Mail, Phone, Edit2, Check, X, AlertCircle, Info, Lock } from 'lucide-react';

export default function ProfileInfo({ user, onUpdateSuccess }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusFeedback, setStatusFeedback] = useState(null);

  // Sync state if user prop changes
  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const validate = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Họ và tên không được để trống.';
    }
    
    if (phone.trim()) {
      const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
      if (!phoneRegex.test(phone.trim())) {
        errors.phone = 'Số điện thoại không đúng định dạng (VD: 0912345678).';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setFieldErrors({});
    setIsEditing(false);
    setStatusFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusFeedback(null);

    if (!validate()) return;

    setLoading(true);

    try {
      // Simulate API call to backend or handle response
      // Note: Backend currently exposes GET /api/auth/me. PATCH /api/auth/me is pending backend implementation.
      await new Promise((res) => setTimeout(res, 600));

      if (onUpdateSuccess) {
        onUpdateSuccess({ name: name.trim(), phone: phone.trim() });
      }

      setStatusFeedback({
        type: 'info',
        message: 'Đã cập nhật thông tin hiển thị trên giao diện.',
        detail: 'CẦN BỔ SUNG BACKEND API: Endpoint PATCH /api/auth/me hoặc /api/users/profile để lưu thay đổi thông tin cá nhân vào cơ sở dữ liệu MySQL.'
      });

      setIsEditing(false);
    } catch (err) {
      setStatusFeedback({
        type: 'error',
        message: 'Không thể cập nhật thông tin. Vui lòng thử lại sau.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="profile-section-card" id="personal-info">
      <div className="section-card-header">
        <div className="header-title-group">
          <div className="section-icon-badge">
            <User size={18} />
          </div>
          <div>
            <h2 className="section-title">Thông tin cá nhân</h2>
            <p className="section-subtitle">Quản lý họ tên, email và số điện thoại liên lạc</p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setIsEditing(true)}
            aria-label="Chỉnh sửa thông tin cá nhân"
          >
            <Edit2 size={14} />
            <span>Chỉnh sửa</span>
          </button>
        )}
      </div>

      {statusFeedback && (
        <div className={`status-feedback-banner feedback-${statusFeedback.type}`}>
          <div className="feedback-content">
            {statusFeedback.type === 'error' ? <AlertCircle size={18} /> : <Info size={18} />}
            <div>
              <p className="feedback-message">{statusFeedback.message}</p>
              {statusFeedback.detail && (
                <p className="feedback-detail">{statusFeedback.detail}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            className="btn-close-feedback"
            onClick={() => setStatusFeedback(null)}
            aria-label="Đóng thông báo"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="profile-form">
        <div className="form-grid-2">
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="user-fullname" className="form-label">
              Họ và tên <span className="required-mark">*</span>
            </label>
            <div className="input-with-icon">
              <User size={16} className="input-icon" />
              <input
                id="user-fullname"
                type="text"
                className={`form-input ${fieldErrors.name ? 'input-error' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing || loading}
                placeholder="Nhập họ và tên"
                required
              />
            </div>
            {fieldErrors.name && <p className="field-error-text">{fieldErrors.name}</p>}
          </div>

          {/* Phone Number */}
          <div className="form-group">
            <label htmlFor="user-phone" className="form-label">
              Số điện thoại
            </label>
            <div className="input-with-icon">
              <Phone size={16} className="input-icon" />
              <input
                id="user-phone"
                type="tel"
                className={`form-input ${fieldErrors.phone ? 'input-error' : ''}`}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!isEditing || loading}
                placeholder="Nhập số điện thoại (ví dụ: 0912345678)"
              />
            </div>
            {fieldErrors.phone && <p className="field-error-text">{fieldErrors.phone}</p>}
          </div>
        </div>

        {/* Email - Always Read Only */}
        <div className="form-group">
          <div className="label-with-tag">
            <label htmlFor="user-email" className="form-label">
              Địa chỉ Email
            </label>
            <span className="badge-readonly" title="Email được cố định theo tài khoản đăng ký">
              <Lock size={12} /> Read-only
            </span>
          </div>
          <div className="input-with-icon">
            <Mail size={16} className="input-icon" />
            <input
              id="user-email"
              type="email"
              className="form-input form-input-disabled"
              value={user?.email || ''}
              disabled
              readOnly
            />
          </div>
          <p className="field-hint-text">Email được cố định theo tài khoản của bạn tại GOOD COFFEE.</p>
        </div>

        {/* Action Buttons in Edit Mode */}
        {isEditing && (
          <div className="form-actions-bar">
            <button
              type="button"
              className="btn-ghost"
              onClick={handleCancel}
              disabled={loading}
            >
              <X size={16} /> Hủy
            </button>
            <button
              type="submit"
              className="btn-accent"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-sm" /> Đang lưu...
                </>
              ) : (
                <>
                  <Check size={16} /> Lưu thay đổi
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
