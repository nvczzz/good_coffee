import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  KeyRound,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  Info,
  Lock,
  CheckCircle,
  History,
  Monitor,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import authService from '../services/authService.js';

// Rút gọn chuỗi User-Agent thành tên trình duyệt dễ đọc
function summarizeUserAgent(ua) {
  if (!ua) return 'Trình duyệt / Thiết bị không xác định';
  if (ua.includes('Edg/')) return 'Microsoft Edge';
  if (ua.includes('Chrome/')) return 'Google Chrome';
  if (ua.includes('Firefox/')) return 'Mozilla Firefox';
  if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'Safari';
  return ua.slice(0, 60);
}

// Trang bảo mật tài khoản: đổi/tạo mật khẩu và xem lịch sử đăng nhập gần đây
export default function SecurityPage() {
  const { user, updateUser } = useAuth();
  const hasPassword = user?.has_password !== false;

  // State form đổi/tạo mật khẩu và lịch sử đăng nhập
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

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Tải danh sách lịch sử đăng nhập gần đây khi mở trang
  useEffect(() => {
    let active = true;
    (async () => {
      const res = await authService.getLoginHistory();
      if (!active) return;
      if (res.success && Array.isArray(res.data)) {
        setHistory(res.data);
      }
      setHistoryLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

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

  // Kiểm tra hợp lệ mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu
  const validate = () => {
    const errs = {};
    if (hasPassword && !currentPassword) {
      errs.currentPassword = 'Mật khẩu hiện tại không được để trống.';
    }

    if (!newPassword) {
      errs.newPassword = 'Mật khẩu mới không được để trống.';
    } else if (newPassword.length < 8) {
      errs.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự.';
    } else if (hasPassword && newPassword === currentPassword) {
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

  // Gửi yêu cầu đổi hoặc tạo mật khẩu mới và cập nhật trạng thái user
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
        if (user && !user.has_password) {
          updateUser({ ...user, has_password: true });
        }
        setFeedback({
          type: 'success',
          message: res.data?.message || 'Đổi mật khẩu thành công.',
        });
        resetForm();
        setIsOpen(false);
      } else {
        setFeedback({
          type: 'error',
          message: res.error?.message || 'Không thể đổi mật khẩu. Vui lòng thử lại.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Đã xảy ra lỗi khi xử lý yêu cầu. Vui lòng thử lại.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-subpage-container">
      {/* Breadcrumb Navigation */}
      <nav className="account-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">Trang chủ</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item">Tài khoản</span>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item active">Bảo mật</span>
      </nav>

      {/* Header Title Block */}
      <div className="account-subpage-header">
        <h1 className="account-subpage-title">Bảo mật tài khoản</h1>
        <p className="account-subpage-subtitle">Quản lý mật khẩu và duy trì an toàn tài khoản của bạn tại GOOD COFFEE.</p>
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

      {/* Thẻ quản lý mật khẩu tài khoản (đổi hoặc tạo mới cho tài khoản Google) */}
      <div className="account-card-panel">
        <div className="panel-header flex-between">
          <div>
            <h3 className="panel-title">Mật khẩu tài khoản</h3>
            <p className="panel-subtitle">
              {hasPassword
                ? 'Nên sử dụng mật khẩu mạnh chứa ký tự số và chữ hoa'
                : 'Tài khoản đăng nhập bằng Google - bạn có thể tạo thêm mật khẩu để đăng nhập bằng email'}
            </p>
          </div>

          {!isOpen && (
            <button
              type="button"
              className="btn-accent btn-sm"
              onClick={handleToggleOpen}
            >
              <KeyRound size={15} /> {hasPassword ? 'Đổi mật khẩu' : 'Tạo mật khẩu'}
            </button>
          )}
        </div>

        {!isOpen ? (
          <div className="password-display-box">
            <div className="password-masked-text">
              <Lock size={16} /> <span>{hasPassword ? '••••••••••••' : 'Chưa thiết lập mật khẩu riêng'}</span>
            </div>
            <span className="security-status-badge">{hasPassword ? 'Đã bảo vệ' : 'Đăng nhập Google'}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="profile-form password-form-animated">
            {hasPassword && (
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
            )}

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
                    placeholder="Tối thiểu 8 ký tự"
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
                    <Check size={16} /> {hasPassword ? 'Đổi mật khẩu' : 'Lưu mật khẩu'}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Thẻ hiển thị lịch sử đăng nhập gần đây */}
      <div className="account-card-panel" style={{ marginTop: '1.5rem' }}>
        <div className="panel-header">
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={18} /> Lịch sử đăng nhập gần đây
          </h3>
          <p className="panel-subtitle">Theo dõi các lần đăng nhập gần nhất vào tài khoản của bạn</p>
        </div>

        {historyLoading ? (
          <p className="panel-subtitle">Đang tải lịch sử đăng nhập...</p>
        ) : history.length === 0 ? (
          <p className="panel-subtitle">Chưa có dữ liệu lịch sử đăng nhập.</p>
        ) : (
          <div className="login-history-list">
            {history.map((item) => (
              <div key={item.id} className="login-history-item">
                <div className="login-history-item__main">
                  <Monitor size={16} className="login-history-item__icon" />
                  <div>
                    <p className="login-history-item__device">{summarizeUserAgent(item.user_agent)}</p>
                    <p className="login-history-item__meta">
                      IP: {item.ip_address || 'Không rõ'} ·{' '}
                      {new Date(item.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
                <span className={`login-provider-badge provider-${item.provider?.toLowerCase()}`}>
                  {item.provider === 'GOOGLE' ? 'Google' : 'Email'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
