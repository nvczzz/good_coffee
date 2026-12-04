import React, { useEffect, useState } from 'react';
import { checkHealth } from '../services/healthService';
import { Activity, CheckCircle2, XCircle, RefreshCw, Server } from 'lucide-react';

// Trang kiểm tra tình trạng kết nối và phản hồi của Backend Health Check API
export default function HealthPage() {
  // State lưu trạng thái tải, dữ liệu health check và lỗi kết nối
  const [loading, setLoading] = useState(true);
  const [healthData, setHealthData] = useState(null);
  const [error, setError] = useState(null);

  // Gọi API /api/health để kiểm tra trạng thái server
  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    const res = await checkHealth();
    if (res.success) {
      setHealthData(res.data);
    } else {
      setError(res.error?.message || 'Không thể lấy trạng thái server');
    }
    setLoading(false);
  };

  // Tự động kiểm tra health check khi mở trang
  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <div className="card" style={{ maxWidth: '650px', margin: '2rem auto' }}>
      <div className="card-title">
        <Activity color="#6f4e37" size={24} />
        Kiểm Tra Backend Health Check API
      </div>

      <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: 'var(--font-size-label)' }}>
        Endpoint: <code>GET /api/health</code>
      </p>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-coffee-main)' }}>
          <RefreshCw className="spin" size={20} />
          <span>Đang kết nối đến Python REST API...</span>
        </div>
      ) : error ? (
        <div>
          <div className="badge-status error" style={{ marginBottom: '1rem', padding: '0.5rem 0.75rem', fontSize: 'var(--font-size-label)' }}>
            <XCircle size={18} /> Kết nối thất bại
          </div>
          <div style={{ background: 'var(--color-error-bg)', color: 'var(--color-error)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-label)' }}>
            {error}
          </div>
        </div>
      ) : (
        <div>
          <div className="badge-status success" style={{ marginBottom: '1rem', padding: '0.5rem 0.75rem', fontSize: 'var(--font-size-label)' }}>
            <CheckCircle2 size={18} /> Backend đang hoạt động bình thường
          </div>
          <pre style={{ background: '#2c1d11', color: '#faedcd', padding: '1rem', borderRadius: 'var(--radius-sm)', overflowX: 'auto', fontSize: 'var(--font-size-label)', fontFamily: 'var(--font-mono)' }}>
            {JSON.stringify(healthData, null, 2)}
          </pre>
        </div>
      )}

      <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
        <button className="btn-primary" onClick={fetchHealth} disabled={loading}>
          <RefreshCw size={16} /> Tải lại kiểm tra
        </button>
      </div>
    </div>
  );
}
