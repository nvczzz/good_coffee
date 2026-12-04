import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import authService from '../services/authService.js';
import { useAuth } from '../hooks/useAuth.js';
import { CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

// Trang xác thực email: tự động đọc uid/token từ URL và gọi API xác nhận tài khoản
export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') || '';
  const token = searchParams.get('token') || '';
  const { isAuthenticated, updateUser } = useAuth();

  // State trạng thái xác thực (loading | success | error) và thông báo hiển thị
  const hasParams = Boolean(uid && token);
  const [status, setStatus] = useState(hasParams ? 'loading' : 'error'); // loading | success | error
  const [message, setMessage] = useState(
    hasParams
      ? 'Đang xác thực địa chỉ email của bạn...'
      : 'Liên kết xác thực email không hợp lệ hoặc bị thiếu thông tin.'
  );

  // Tự động gọi API xác thực email khi có đủ uid và token trên URL
  useEffect(() => {
    if (!uid || !token) return undefined;
    let active = true;

    (async () => {
      const res = await authService.verifyEmail({ uid, token });
      if (!active) return;
      if (res.success) {
        setStatus('success');
        setMessage(res.data?.message || 'Xác thực email thành công!');
        if (isAuthenticated && res.data?.user) {
          updateUser(res.data.user);
        }
      } else {
        setStatus('error');
        setMessage(res.error?.message || 'Liên kết xác thực không hợp lệ hoặc đã được sử dụng.');
      }
    })();

    return () => {
      active = false;
    };
  }, [uid, token, isAuthenticated, updateUser]);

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
          <h1 className="auth-brand__title">XÁC THỰC EMAIL</h1>
          <p className="auth-brand__subtitle">Good Coffee - Good Day</p>
        </div>

        {/* Hiển thị kết quả xác thực theo trạng thái loading / success / error */}
        {status === 'loading' && (
          <div className="auth-success" role="status" style={{ justifyContent: 'center' }}>
            <span
              className="auth-btn__spinner"
              style={{
                width: 18,
                height: 18,
                borderColor: 'rgba(227, 169, 79, 0.3)',
                borderTopColor: 'var(--color-accent-gold)',
              }}
            />
            <span>{message}</span>
          </div>
        )}

        {status === 'success' && (
          <div className="auth-success" role="status">
            <CheckCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="auth-error" role="alert">
            <AlertCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        <p className="auth-footer">
          <Link className="auth-footer__link auth-back-link" to={isAuthenticated ? '/profile' : '/login'}>
            <ArrowLeft size={14} />{' '}
            {isAuthenticated ? 'Quay lại hồ sơ tài khoản' : 'Đi tới trang đăng nhập'}
          </Link>
        </p>
      </div>
    </div>
  );
}
