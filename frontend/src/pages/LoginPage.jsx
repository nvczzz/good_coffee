import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Coffee, Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isLoading, error, clearError, user } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      const from = location.state?.from?.pathname;
      if (from && from !== '/login' && from !== '/register') {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === 'ADMIN' ? '/admin' : '/', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate, location]);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (localError) setLocalError('');
    if (error) clearError();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    const emailTrimmed = form.email.trim();
    const password = form.password;

    if (!emailTrimmed) return setLocalError('Email không được để trống.');
    if (!password) return setLocalError('Mật khẩu không được để trống.');

    setSubmitting(true);
    const result = await login({ email: emailTrimmed, password });
    setSubmitting(false);

    if (!result.success) {
      setLocalError(result.error?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    }
  }

  const displayError = localError || error?.message;

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-brand__icon">
            <Coffee size={32} />
          </div>
          <h1 className="auth-brand__title">Cà Phê AI</h1>
          <p className="auth-brand__subtitle">Đăng nhập vào tài khoản của bạn</p>
        </div>

        {/* Error Banner */}
        {displayError && (
          <div className="auth-error" role="alert">
            <AlertCircle size={16} />
            <span>{displayError}</span>
          </div>
        )}

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="login-email">
              Email
            </label>
            <div className="auth-field__input-wrap">
              <Mail className="auth-field__icon" size={18} />
              <input
                id="login-email"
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

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="login-password">
              Mật khẩu
            </label>
            <div className="auth-field__input-wrap">
              <Lock className="auth-field__icon" size={18} />
              <input
                id="login-password"
                className="auth-field__input auth-field__input--padded-right"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="current-password"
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
          </div>

          <button
            id="login-submit"
            type="submit"
            className="auth-btn"
            disabled={submitting || isLoading}
          >
            {submitting ? (
              <span className="auth-btn__spinner" />
            ) : (
              <>
                <LogIn size={18} />
                Đăng nhập
              </>
            )}
          </button>
        </form>

        {/* Footer link */}
        <p className="auth-footer">
          Chưa có tài khoản?{' '}
          <Link className="auth-footer__link" to="/register">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
