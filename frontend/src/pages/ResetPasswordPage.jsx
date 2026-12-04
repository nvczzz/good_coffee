import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import authService from '../services/authService.js';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, KeyRound, ArrowLeft } from 'lucide-react';

// Trang đặt lại mật khẩu: đọc uid và token từ URL để cập nhật mật khẩu mới
export default function ResetPasswordPage() {
  // Lấy uid và token xác thực từ query string trên URL
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') || '';
  const token = searchParams.get('token') || '';

  // State mật khẩu mới, trạng thái ẩn/hiện và thông báo kết quả
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Kiểm tra token, mật khẩu mới và gửi yêu cầu đặt lại mật khẩu
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!uid || !token) {
      setError('Liên kết đặt lại mật khẩu thiếu thông tin xác thực.');
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setError('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    const res = await authService.resetPassword({
      uid,
      token,
      new_password: newPassword,
    });
    setSubmitting(false);

    if (res.success) {
      setSuccessMsg(
        res.data?.message || 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.'
      );
    } else {
      setError(res.error?.message || 'Liên kết không hợp lệ hoặc đã hết hạn.');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand__icon">
            <img
              src="/src/assets/images/logo.png"
              alt="GOOD COFFEE"
              style={{ width: 80, height: 80, objectFit: 'contain', borderRadius: 12 }}
            />
          </div>
          <h1 className="auth-brand__title">ĐẶT LẠI MẬT KHẨU</h1>
          <p className="auth-brand__subtitle">Tạo mật khẩu mới cho tài khoản GOOD COFFEE</p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Hiển thị thông báo thành công hoặc form nhập mật khẩu mới */}
        {successMsg ? (
          <div className="auth-success" role="status">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="reset-password">
                Mật khẩu mới
              </label>
              <div className="auth-field__input-wrap">
                <Lock className="auth-field__icon" size={18} />
                <input
                  id="reset-password"
                  className="auth-field__input auth-field__input--padded-right"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                  required
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="auth-field__toggle"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="reset-confirm-password">
                Xác nhận mật khẩu mới
              </label>
              <div className="auth-field__input-wrap">
                <Lock className="auth-field__icon" size={18} />
                <input
                  id="reset-confirm-password"
                  className="auth-field__input auth-field__input--padded-right"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Nhập lại mật khẩu mới"
                  autoComplete="new-password"
                  required
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="auth-field__toggle"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-btn" disabled={submitting}>
              {submitting ? (
                <span className="auth-btn__spinner" />
              ) : (
                <>
                  <KeyRound size={17} />
                  Xác nhận đặt lại mật khẩu
                </>
              )}
            </button>
          </form>
        )}

        <p className="auth-footer">
          <Link className="auth-footer__link auth-back-link" to="/login">
            <ArrowLeft size={14} /> Đi tới trang đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

