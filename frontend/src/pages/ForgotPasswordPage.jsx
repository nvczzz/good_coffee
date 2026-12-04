import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/authService.js';
import { Mail, ArrowLeft, Send, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';

// Trang quên mật khẩu: gửi yêu cầu nhận liên kết đặt lại mật khẩu qua email
export default function ForgotPasswordPage() {
  // State lưu email, trạng thái gửi và thông báo phản hồi
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [devPreviewUrl, setDevPreviewUrl] = useState('');

  // Validate định dạng email và gọi API gửi yêu cầu đặt lại mật khẩu
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setDevPreviewUrl('');

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Vui lòng nhập địa chỉ email của bạn.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Địa chỉ email không hợp lệ.');
      return;
    }

    setSubmitting(true);
    const res = await authService.forgotPassword({ email: trimmed });
    setSubmitting(false);

    if (res.success) {
      setSuccessMsg(
        res.data?.message ||
          'Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được gửi.'
      );
      if (res.data?.dev_preview_url) {
        setDevPreviewUrl(res.data.dev_preview_url);
      }
    } else {
      setError(res.error?.message || 'Không thể gửi yêu cầu. Vui lòng thử lại.');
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
          <h1 className="auth-brand__title">QUÊN MẬT KHẨU</h1>
          <p className="auth-brand__subtitle">
            Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu
          </p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="auth-success" role="status">
            <CheckCircle size={16} />
            <div>
              <p>{successMsg}</p>
              {devPreviewUrl && (
                <p className="auth-dev-preview">
                  Chế độ dev (chưa cấu hình SMTP):{' '}
                  <a href={devPreviewUrl} className="auth-footer__link">
                    Mở liên kết đặt lại mật khẩu <ExternalLink size={12} style={{ display: 'inline' }} />
                  </a>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Form nhập email để yêu cầu liên kết đặt lại mật khẩu */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="forgot-email">
              Email tài khoản
            </label>
            <div className="auth-field__input-wrap">
              <Mail className="auth-field__icon" size={18} />
              <input
                id="forgot-email"
                className="auth-field__input"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={submitting}
              />
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={submitting}>
            {submitting ? (
              <span className="auth-btn__spinner" />
            ) : (
              <>
                <Send size={17} />
                Gửi liên kết đặt lại mật khẩu
              </>
            )}
          </button>
        </form>

        <p className="auth-footer">
          <Link className="auth-footer__link auth-back-link" to="/login">
            <ArrowLeft size={14} /> Quay lại đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

