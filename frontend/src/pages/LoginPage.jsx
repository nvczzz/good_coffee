import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import authService from '../services/authService.js';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';

const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client';

// Nạp script Google Identity Services một lần duy nhất để hỗ trợ đăng nhập Google
function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.google?.accounts?.oauth2) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GOOGLE_GSI_SRC}"]`);
    if (existing) {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Không thể tải Google Identity Services.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GOOGLE_GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Không thể tải Google Identity Services.'));
    document.head.appendChild(script);
  });
}

// Trang đăng nhập: hỗ trợ đăng nhập bằng Email/Mật khẩu và Google OAuth
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGoogle, isAuthenticated, isLoading, error, clearError, user } = useAuth();

  // State form đăng nhập, ghi nhớ đăng nhập và Google OAuth
  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(() => (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim());
  const [localError, setLocalError] = useState('');

  // Tự động chuyển hướng nếu người dùng đã đăng nhập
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

  // Lấy Google Client ID từ backend (nếu chưa có ở env) và tải trước script GIS
  useEffect(() => {
    let active = true;
    if (!googleClientId) {
      authService.getGoogleConfig().then((res) => {
        if (active && res?.success && res?.data?.client_id) {
          setGoogleClientId(res.data.client_id);
        }
      }).catch(() => {});
    }
    loadGoogleIdentityScript().catch(() => {});
    return () => { active = false; };
  }, [googleClientId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (localError) setLocalError('');
    if (error) clearError();
  }

  // Validate thông tin và gửi yêu cầu đăng nhập bằng email/mật khẩu
  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    const emailTrimmed = form.email.trim();
    const password = form.password;

    if (!emailTrimmed) return setLocalError('Email không được để trống.');
    if (!password) return setLocalError('Mật khẩu không được để trống.');

    setSubmitting(true);
    const result = await login({ email: emailTrimmed, password, rememberMe });
    setSubmitting(false);

    if (!result.success) {
      setLocalError(result.error?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    }
  }

  // Mở popup Google OAuth lấy access_token và đăng nhập vào hệ thống
  async function handleGoogleLogin() {
    if (error) clearError();
    setLocalError('');

    let clientId = googleClientId;
    if (!clientId) {
      const cfg = await authService.getGoogleConfig();
      if (cfg?.success && cfg?.data?.client_id) {
        clientId = cfg.data.client_id;
        setGoogleClientId(clientId);
      }
    }

    if (!clientId) {
      setLocalError(
        'Chưa cấu hình Google Client ID. Vui lòng thêm GOOGLE_CLIENT_ID (hoặc VITE_GOOGLE_CLIENT_ID) vào file .env.'
      );
      return;
    }

    setGoogleSubmitting(true);
    try {
      await loadGoogleIdentityScript();
      if (!window.google?.accounts?.oauth2) {
        throw new Error('Dịch vụ Google Đăng nhập chưa sẵn sàng.');
      }

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse?.error || !tokenResponse?.access_token) {
            setGoogleSubmitting(false);
            setLocalError('Đăng nhập Google bị hủy hoặc không thành công.');
            return;
          }
          const result = await loginWithGoogle({
            access_token: tokenResponse.access_token,
            rememberMe,
          });
          setGoogleSubmitting(false);
          if (!result.success) {
            setLocalError(result.error?.message || 'Đăng nhập Google thất bại. Vui lòng thử lại.');
          }
        },
        error_callback: () => {
          setGoogleSubmitting(false);
          setLocalError('Không thể mở cửa sổ đăng nhập Google. Vui lòng kiểm tra trình chặn popup.');
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      setGoogleSubmitting(false);
      setLocalError(err.message || 'Không thể kết nối đến Google.');
    }
  }

  const displayError = localError || error?.message;

  return (
    <div className="auth-page">
      <div className="auth-card">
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

        {/* Form đăng nhập bằng Email và Mật khẩu */}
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

          <div className="auth-options-row">
            <label className="auth-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={submitting || googleSubmitting || isLoading}
              />
              <span>Ghi nhớ đăng nhập</span>
            </label>
            <Link to="/forgot-password" className="auth-forgot-link">
              Quên mật khẩu?
            </Link>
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

        {/*
          From Uiverse.io by Yaya12085 - https://uiverse.io/Yaya12085/short-panda-24
          MIT License, Copyright (c) Yaya12085 (Yaya Mohamed)
        */}
        <div className="uiverse-social-message">
          <div className="uiverse-social-line" />
          <p className="uiverse-social-text">Hoặc đăng nhập bằng</p>
          <div className="uiverse-social-line" />
        </div>

        <div className="uiverse-social-icons">
          <button
            type="button"
            aria-label="Đăng nhập bằng Google"
            className="uiverse-google-btn"
            onClick={handleGoogleLogin}
            disabled={submitting || googleSubmitting || isLoading}
          >
            {googleSubmitting ? (
              <span className="auth-btn__spinner" style={{ width: 18, height: 18, borderColor: 'rgba(227, 169, 79, 0.3)', borderTopColor: 'var(--color-accent-gold)' }} />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="uiverse-google-icon" aria-hidden="true">
                <path d="M16.318 13.714v5.484h9.078c-0.37 2.354-2.745 6.901-9.078 6.901-5.458 0-9.917-4.521-9.917-10.099s4.458-10.099 9.917-10.099c3.109 0 5.193 1.318 6.38 2.464l4.339-4.182c-2.786-2.599-6.396-4.182-10.719-4.182-8.844 0-16 7.151-16 16s7.156 16 16 16c9.234 0 15.365-6.49 15.365-15.635 0-1.052-0.115-1.854-0.255-2.651z" />
              </svg>
            )}
            <span>{googleSubmitting ? 'Đang kết nối Google...' : 'Google'}</span>
          </button>
        </div>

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
