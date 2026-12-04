import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, AlertCircle, CheckCircle } from 'lucide-react';

// Trang đăng ký tài khoản mới: validate thông tin, đánh giá độ mạnh mật khẩu và gọi API đăng ký
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading, error, clearError, user } = useAuth();

  // State dữ liệu form đăng ký, hiển thị mật khẩu và lỗi cục bộ
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  // Tự động chuyển hướng nếu người dùng đã đăng nhập
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (localError) setLocalError('');
    if (error) clearError();
  }

  // Kiểm tra hợp lệ họ tên, email, độ dài mật khẩu và mật khẩu xác nhận
  function validateForm() {
    const { name, email, password, confirmPassword } = form;
    if (!name.trim()) return 'Họ tên không được để trống.';
    if (name.trim().length < 2) return 'Họ tên phải có ít nhất 2 ký tự.';
    if (!email.trim()) return 'Email không được để trống.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Email không hợp lệ.';
    if (!password) return 'Mật khẩu không được để trống.';
    if (password.length < 8) return 'Mật khẩu phải có ít nhất 8 ký tự.';
    if (password !== confirmPassword) return 'Mật khẩu xác nhận không khớp.';
    return null;
  }

  // Validate form và gửi yêu cầu tạo tài khoản mới
  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    const validationError = validateForm();
    if (validationError) return setLocalError(validationError);

    setSubmitting(true);
    const result = await register({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    });
    setSubmitting(false);

    if (!result.success) {
      setLocalError(result.error?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    }
  }

  const displayError = localError || error?.message;

  // Tính toán mức độ mạnh của mật khẩu theo độ dài
  const pwLength = form.password.length;
  const pwStrength = pwLength === 0 ? null : pwLength < 8 ? 'weak' : pwLength < 12 ? 'ok' : 'strong';
  const strengthLabel = { weak: 'Yếu', ok: 'Trung bình', strong: 'Mạnh' };
  const strengthClass = { weak: 'pw-weak', ok: 'pw-ok', strong: 'pw-strong' };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--register">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-brand__icon">
            <img src="/src/assets/images/logo.png" alt="GOOD COFFEE" style={{ width: 80, height: 80, objectFit: 'contain', borderRadius: 12 }} />
          </div>
          <h1 className="auth-brand__title">GOOD COFFEE</h1>
          <p className="auth-brand__subtitle">Good Coffee - Good Day</p>
        </div>

        {/* Error Banner */}
        {displayError && (
          <div className="auth-error" role="alert">
            <AlertCircle size={16} />
            <span>{displayError}</span>
          </div>
        )}

        {/* Form đăng ký tài khoản mới */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Name */}
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="register-name">
              Họ và tên
            </label>
            <div className="auth-field__input-wrap">
              <User className="auth-field__icon" size={18} />
              <input
                id="register-name"
                className="auth-field__input"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                autoComplete="name"
                required
                disabled={submitting || isLoading}
              />
            </div>
          </div>

          {/* Email */}
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="register-email">
              Email
            </label>
            <div className="auth-field__input-wrap">
              <Mail className="auth-field__icon" size={18} />
              <input
                id="register-email"
                className="auth-field__input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={submitting || isLoading}
              />
            </div>
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="register-password">
              Mật khẩu
            </label>
            <div className="auth-field__input-wrap">
              <Lock className="auth-field__icon" size={18} />
              <input
                id="register-password"
                className="auth-field__input auth-field__input--padded-right"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Tối thiểu 8 ký tự"
                autoComplete="new-password"
                required
                disabled={submitting || isLoading}
              />
              <button
                type="button"
                className="auth-field__toggle"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {/* Strength indicator */}
            {pwStrength && (
              <div className={`pw-strength ${strengthClass[pwStrength]}`}>
                <div className="pw-strength__bar" />
                <span className="pw-strength__label">{strengthLabel[pwStrength]}</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="register-confirm">
              Xác nhận mật khẩu
            </label>
            <div className="auth-field__input-wrap">
              <Lock className="auth-field__icon" size={18} />
              <input
                id="register-confirm"
                className="auth-field__input auth-field__input--padded-right"
                type={showConfirm ? 'text' : 'password'}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Nhập lại mật khẩu"
                autoComplete="new-password"
                required
                disabled={submitting || isLoading}
              />
              <button
                type="button"
                className="auth-field__toggle"
                onClick={() => setShowConfirm(v => !v)}
                aria-label={showConfirm ? 'Ẩn' : 'Hiện'}
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {form.confirmPassword && form.password === form.confirmPassword && (
                <CheckCircle className="auth-field__check" size={18} />
              )}
            </div>
          </div>

          <button
            id="register-submit"
            type="submit"
            className="auth-btn"
            disabled={submitting || isLoading}
          >
            {submitting ? (
              <span className="auth-btn__spinner" />
            ) : (
              <>
                <UserPlus size={18} />
                Tạo tài khoản
              </>
            )}
          </button>
        </form>

        {/* Footer link */}
        <p className="auth-footer">
          Đã có tài khoản?{' '}
          <Link className="auth-footer__link" to="/login">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
