import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, User, Mail, Phone, Clock, Edit2, Check, X, AlertCircle, Info, Lock, CheckCircle, Send, ExternalLink, Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import authService from '../services/authService.js';
import ProfileAvatar from '../components/profile/ProfileAvatar.jsx';

// Thu nhỏ và nén ảnh đại diện sang Data URL (JPEG) trước khi gửi lên server
function resizeImageToDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Không thể tải tệp ảnh lên.'));
    reader.readAsDataURL(file);
  });
}

// Trang hồ sơ cá nhân: xem/cập nhật họ tên, số điện thoại, ảnh đại diện và xác thực email
export default function ProfilePage() {
  const { user: authUser, isLoading, updateUser } = useAuth();
  // State dữ liệu hồ sơ, chế độ chỉnh sửa, tải ảnh đại diện và phản hồi trạng thái
  const [currentUser, setCurrentUser] = useState(authUser);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(authUser?.name || '');
  const [phone, setPhone] = useState(authUser?.phone || '');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusFeedback, setStatusFeedback] = useState(null);
  const fileInputRef = useRef(null);

  // Đồng bộ dữ liệu form khi thông tin user từ AuthContext thay đổi
  useEffect(() => {
    if (authUser) {
      setCurrentUser(authUser);
      setName(authUser.name || '');
      setPhone(authUser.phone || '');
    }
  }, [authUser]);

  const getJoinedDate = () => {
    if (!currentUser?.created_at) return '---';
    try {
      return new Date(currentUser.created_at).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '---';
    }
  };

  // Kiểm tra hợp lệ họ tên và định dạng số điện thoại Việt Nam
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
    setName(currentUser?.name || '');
    setPhone(currentUser?.phone || '');
    setFieldErrors({});
    setIsEditing(false);
    setStatusFeedback(null);
  };

  // Gửi yêu cầu cập nhật họ tên và số điện thoại lên API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusFeedback(null);

    if (!validate()) return;

    setSaving(true);

    try {
      const res = await authService.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
      });

      if (res.success && res.data) {
        setCurrentUser(res.data);
        updateUser(res.data);
        setStatusFeedback({
          type: 'success',
          message: 'Đã lưu thông tin hồ sơ thành công.',
        });
        setIsEditing(false);
      } else {
        setStatusFeedback({
          type: 'error',
          message: res.error?.message || 'Không thể cập nhật thông tin. Vui lòng thử lại sau.',
        });
      }
    } catch {
      setStatusFeedback({
        type: 'error',
        message: 'Không thể cập nhật thông tin. Vui lòng thử lại sau.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Gửi lại email xác thực tài khoản
  const handleResendVerification = async () => {
    setStatusFeedback(null);
    setSendingVerify(true);
    const res = await authService.resendVerification();
    setSendingVerify(false);

    if (res.success) {
      setStatusFeedback({
        type: 'success',
        message: res.data?.message || 'Đã gửi email xác thực.',
        previewUrl: res.data?.dev_preview_url || '',
      });
    } else {
      setStatusFeedback({
        type: 'error',
        message: res.error?.message || 'Không thể gửi email xác thực.',
      });
    }
  };

  // Kiểm tra định dạng/dung lượng ảnh, resize và cập nhật ảnh đại diện
  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusFeedback({ type: 'error', message: 'Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP, GIF).' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStatusFeedback({ type: 'error', message: 'Kích thước ảnh tối đa 5MB.' });
      return;
    }

    setUploadingAvatar(true);
    setStatusFeedback(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      const res = await authService.updateProfile({ avatar_url: dataUrl });
      if (res.success && res.data) {
        setCurrentUser(res.data);
        updateUser(res.data);
        setStatusFeedback({ type: 'success', message: 'Đã cập nhật ảnh đại diện thành công.' });
      } else {
        setStatusFeedback({ type: 'error', message: res.error?.message || 'Không thể cập nhật ảnh đại diện.' });
      }
    } catch (err) {
      setStatusFeedback({ type: 'error', message: err.message || 'Không thể xử lý ảnh đại diện.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    setStatusFeedback(null);
    try {
      const res = await authService.updateProfile({ avatar_url: '' });
      if (res.success && res.data) {
        setCurrentUser(res.data);
        updateUser(res.data);
        setStatusFeedback({ type: 'success', message: 'Đã xóa ảnh đại diện.' });
      }
    } catch {
      setStatusFeedback({ type: 'error', message: 'Không thể xóa ảnh đại diện.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (isLoading) {
    return (
      <div className="account-page-skeleton">
        <div className="skeleton-bar skeleton-title" />
        <div className="skeleton-bar skeleton-card-large" />
      </div>
    );
  }

  return (
    <div className="account-subpage-container">
      {/* Breadcrumb Navigation */}
      <nav className="account-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">Trang chủ</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item">Tài khoản</span>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item active">Hồ sơ</span>
      </nav>

      {/* Header Title */}
      <div className="account-subpage-header">
        <h1 className="account-subpage-title">Hồ sơ của tôi</h1>
        <p className="account-subpage-subtitle">Quản lý thông tin cá nhân của bạn tại GOOD COFFEE.</p>
      </div>

      {/* Thẻ tổng quan hồ sơ và thao tác tải/xóa ảnh đại diện */}
      <div className="profile-overview-card">
        <div className="profile-overview-avatar-block">
          <ProfileAvatar name={currentUser?.name} src={currentUser?.avatar_url} size="large" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            onChange={handleAvatarFileChange}
            aria-label="Chọn ảnh đại diện"
          />
          <button
            type="button"
            className="avatar-upload-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            title="Tải ảnh đại diện lên"
            aria-label="Tải ảnh đại diện lên"
          >
            <Camera size={14} />
          </button>
          {currentUser?.avatar_url && (
            <button
              type="button"
              className="avatar-remove-btn"
              onClick={handleRemoveAvatar}
              disabled={uploadingAvatar}
              title="Xóa ảnh đại diện"
              aria-label="Xóa ảnh đại diện"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>

        <div className="profile-overview-info-block">
          <h2 className="overview-user-name">{currentUser?.name}</h2>
          <p className="overview-user-email">{currentUser?.email}</p>
          <div className="overview-meta-tags">
            <span className={`summary-role-pill role-${currentUser?.role?.toLowerCase()}`}>
              {currentUser?.role === 'ADMIN' ? 'Quản trị viên (Admin)' : 'Khách hàng thân thiết'}
            </span>
            <span className="overview-joined-tag">
              <Clock size={13} /> Tham gia: {getJoinedDate()}
            </span>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="btn-accent btn-sm overview-edit-btn"
            onClick={() => setIsEditing(true)}
          >
            <Edit2 size={14} /> Chỉnh sửa hồ sơ
          </button>
        )}
      </div>

      {/* Biểu mẫu thông tin cá nhân và trạng thái xác thực email */}
      <div className="account-card-panel">
        <div className="panel-header">
          <h3 className="panel-title">Thông tin cá nhân</h3>
          <p className="panel-subtitle">Cập nhật họ tên và số điện thoại liên lạc của bạn</p>
        </div>

        {statusFeedback && (
          <div className={`status-feedback-banner feedback-${statusFeedback.type}`}>
            <div className="feedback-content">
              {statusFeedback.type === 'error' ? (
                <AlertCircle size={18} />
              ) : statusFeedback.type === 'success' ? (
                <CheckCircle size={18} />
              ) : (
                <Info size={18} />
              )}
              <div>
                <p className="feedback-message">{statusFeedback.message}</p>
                {statusFeedback.detail && <p className="feedback-detail">{statusFeedback.detail}</p>}
                {statusFeedback.previewUrl && (
                  <p className="feedback-detail">
                    Chế độ dev:{' '}
                    <a href={statusFeedback.previewUrl} className="auth-footer__link">
                      Mở liên kết xác thực email <ExternalLink size={12} style={{ display: 'inline' }} />
                    </a>
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              className="btn-close-feedback"
              onClick={() => setStatusFeedback(null)}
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
                  disabled={!isEditing || saving}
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
                  disabled={!isEditing || saving}
                  placeholder="Nhập số điện thoại (VD: 0912345678)"
                />
              </div>
              {fieldErrors.phone && <p className="field-error-text">{fieldErrors.phone}</p>}
            </div>
          </div>

          <div className="form-grid-2">
            {/* Email - Always Read Only */}
            <div className="form-group">
              <div className="label-with-tag">
                <label htmlFor="user-email" className="form-label">
                  Địa chỉ Email
                </label>
                <div className="email-verify-meta">
                  {currentUser?.is_email_verified ? (
                    <span className="verify-pill verify-pill--ok">
                      <CheckCircle size={12} /> Đã xác thực
                    </span>
                  ) : (
                    <>
                      <span className="verify-pill verify-pill--pending">
                        Chưa xác thực
                      </span>
                      <button
                        type="button"
                        className="verify-resend-btn"
                        onClick={handleResendVerification}
                        disabled={sendingVerify}
                      >
                        <Send size={12} />
                        {sendingVerify ? 'Đang gửi...' : 'Gửi email xác thực'}
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon" />
                <input
                  id="user-email"
                  type="email"
                  className="form-input form-input-disabled"
                  value={currentUser?.email || ''}
                  disabled
                  readOnly
                />
              </div>
            </div>

            {/* Joined Date - Read Only */}
            <div className="form-group">
              <div className="label-with-tag">
                <label htmlFor="user-joined" className="form-label">
                  Ngày tham gia
                </label>
                {/* <span className="badge-readonly">
                  <Lock size={12} /> Cố định
                </span> */}
              </div>
              <div className="input-with-icon">
                <Clock size={16} className="input-icon" />
                <input
                  id="user-joined"
                  type="text"
                  className="form-input form-input-disabled"
                  value={getJoinedDate()}
                  disabled
                  readOnly
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="form-actions-bar">
              <button
                type="button"
                className="btn-ghost"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={16} /> Hủy
              </button>
              <button
                type="submit"
                className="btn-accent"
                disabled={saving}
              >
                {saving ? (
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
      </div>
    </div>
  );
}
