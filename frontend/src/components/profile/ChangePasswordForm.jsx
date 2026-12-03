import React, { useState } from 'react';
import { Shield, KeyRound, Eye, EyeOff, Check, X, AlertCircle, Info, CheckCircle } from 'lucide-react';
import authService from '../../services/authService.js';

export default function ChangePasswordForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({});
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const handleToggleOpen = () => {
    setIsOpen((prev) => !prev);
    setFeedback(null);
    resetForm();
  };

  const validate = () => {
    const errs = {};
    if (!currentPassword) {
      errs.currentPassword = 'Mật khẩu hiện tại không được để trống.';
    }

    if (!newPassword) {
      errs.newPassword = 'Mật khẩu mới không được để trống.';
    } else if (newPassword.length < 8) {
      errs.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự.';
    } else if (newPassword === currentPassword) {
      errs.newPassword = 'Mật khẩu mới không được trùng với mật khẩu hiện tại.';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Xác nhận mật khẩu mới không được để trống.';
    } else if (newPassword !== confirmPassword) {
      errs.confirmPassword = 'Xác nhận mật khẩu không khớp với mật khẩu mới.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!validate()) return;

    setLoading(true);

    try {
      const res = await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      if (res.success) {
        setFeedback({
          type: 'success',
          message: res.data?.message || 'Đổi mật khẩu thành công.'
        });
        resetForm();
        setIsOpen(false);
      } else {
        setFeedback({
          type: 'error',
          message: res.error?.message || 'Không thể đổi mật khẩu. Vui lòng thử lại.'
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Đã xảy ra lỗi khi xử lý yêu cầu. Vui lòng thử lại.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="profile-section-card" id="security-password">
      <div className="section-card-header">
        <div className="header-title-group">
          <div className="section-icon-badge">
            <Shield size={18} />
          </div>
          <div>
            <h2 className="section-title">Bảo mật tài khoản</h2>
            <p className="section-subtitle">Đổi mật khẩu để bảo vệ tài khoản của bạn</p>
          </div>
        </div>

        {!isOpen && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={handleToggleOpen}
          >
            <KeyRound size={14} />
            <span>Đổi mật khẩu</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className={`status-feedback-banner feedback-${feedback.type}`}>
          <div className="feedback-content">
            {feedback.type === 'error' ? (
              <AlertCircle size={18} />
            ) : feedback.type === 'success' ? (
              <CheckCircle size={18} />
            ) : (
              <Info size={18} />
            )}
            <div>
              <p className="feedback-message">{feedback.message}</p>
              {feedback.detail && <p className="feedback-detail">{feedback.detail}</p>}
            </div>
          </div>
          <button
            type="button"
            className="btn-close-feedback"
            onClick={() => setFeedback(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {isOpen && (
        <form onSubmit={handleSubmit} className="profile-form password-form-animated">
          {/* Current Password */}
          <div className="form-group">
            <label htmlFor="current-password-input" className="form-label">
              Mật khẩu hiện tại <span className="required-mark">*</span>
            </label>
            <div className="input-with-icon">
              <KeyRound size={16} className="input-icon" />
              <input
                id="current-password-input"
                type={showCurrent ? 'text' : 'password'}
                className={`form-input ${errors.currentPassword ? 'input-error' : ''}`}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={loading}
                placeholder="Nhập mật khẩu hiện tại"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setShowCurrent(!showCurrent)}
                tabIndex={-1}
                aria-label={showCurrent ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
              >
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="field-error-text">{errors.currentPassword}</p>
            )}
          </div>

          <div className="form-grid-2">
            {/* New Password */}
            <div className="form-group">
              <label htmlFor="new-password-input" className="form-label">
                Mật khẩu mới <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <KeyRound size={16} className="input-icon" />
                <input
                  id="new-password-input"
                  type={showNew ? 'text' : 'password'}
                  className={`form-input ${errors.newPassword ? 'input-error' : ''}`}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Nhập mật khẩu mới (tối thiểu 8 ký tự)"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="btn-toggle-password"
                  onClick={() => setShowNew(!showNew)}
                  tabIndex={-1}
                  aria-label={showNew ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="field-error-text">{errors.newPassword}</p>
              )}
            </div>

            {/* Confirm New Password */}
            <div className="form-group">
              <label htmlFor="confirm-password-input" className="form-label">
                Xác nhận mật khẩu mới <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <KeyRound size={16} className="input-icon" />
                <input
                  id="confirm-password-input"
                  type={showConfirm ? 'text' : 'password'}
                  className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Nhập lại mật khẩu mới"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="btn-toggle-password"
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  aria-label={showConfirm ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="field-error-text">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="form-actions-bar">
            <button
              type="button"
              className="btn-ghost"
              onClick={handleToggleOpen}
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
                  <span className="spinner-sm" /> Đang cập nhật...
                </>
              ) : (
                <>
                  <Check size={16} /> Đổi mật khẩu
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
