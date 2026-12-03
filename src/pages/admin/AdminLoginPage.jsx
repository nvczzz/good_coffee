import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Coffee, Lock, Mail, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { loginAdmin, isAdmin, user } = useAuth();

  const [email, setEmail] = useState('admin@brewly.vn');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (user && isAdmin) {
    navigate('/admin', { replace: true });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await loginAdmin(email.trim(), password);
      navigate('/admin');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Đăng nhập không thành công. Kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-[#E8E0D7] shadow-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#6F4E37] flex items-center justify-center text-white mx-auto shadow-md">
            <Coffee className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#241A14]">Brewly Admin</h1>
          <p className="text-xs text-[#806F63]">
            Đăng nhập hệ thống quản trị cửa hàng cà phê Brewly.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#241A14] uppercase tracking-wider block">
              Email Quản Trị
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                id="admin-email-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@brewly.vn"
                className="w-full pl-10 pr-4 py-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#241A14] uppercase tracking-wider block">
              Mật Khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                id="admin-password-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-[#F8F5F0] border border-[#E8E0D7] rounded-xl text-sm font-bold text-[#241A14]"
              />
            </div>
          </div>

          <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
            💡 <strong>Tài khoản mặc định:</strong> admin@brewly.vn / admin123
          </div>

          <button
            type="submit"
            id="admin-login-submit-btn"
            disabled={loading}
            className="w-full py-4 bg-[#6F4E37] hover:bg-[#4A3022] text-white font-black text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang xác thực...</span>
              </>
            ) : (
              <>
                <span>Vào Trang Quản Trị</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link to="/" className="text-xs text-[#806F63] hover:text-[#6F4E37] font-semibold">
            ← Trở lại trang chủ khách hàng
          </Link>
        </div>
      </div>
    </div>
  );
};
