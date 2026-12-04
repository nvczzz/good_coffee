import React, { useEffect, useState } from 'react';
import { CreditCard, CheckCircle, AlertTriangle, RefreshCw, ShieldCheck, Truck, Landmark, Info, Copy, Check, Clock } from 'lucide-react';
import paymentService from '../../services/paymentService.js';
import ProductPrice from '../product/ProductPrice.jsx';
import vietqrImage from '../../assets/images/vietqr.png';

// Thông tin hiển thị theo từng phương thức và trạng thái thanh toán
const METHOD_LABELS = {
  COD: { title: 'Thanh toán khi nhận hàng (COD)', icon: Truck, desc: 'Thanh toán tiền mặt cho tài xế khi nhận hàng.' },
  BANK_TRANSFER: { title: 'Chuyển khoản Ngân hàng', icon: Landmark, desc: 'Chuyển khoản qua Ngân hàng / Quét mã QR.' },
  ONLINE: { title: 'Thanh toán Trực tuyến', icon: CreditCard, desc: 'Thanh toán qua Ví điện tử / Thẻ ngân hàng.' },
};

const STATUS_BADGES = {
  PENDING: { label: 'Chờ thanh toán', class: 'pay-badge-pending' },
  PROCESSING: { label: 'Đang xử lý', class: 'pay-badge-processing' },
  PAID: { label: 'Đã thanh toán', class: 'pay-badge-paid' },
  FAILED: { label: 'Thanh toán thất bại', class: 'pay-badge-failed' },
  CANCELLED: { label: 'Đã hủy', class: 'pay-badge-cancelled' },
  REFUNDED: { label: 'Đã hoàn tiền', class: 'pay-badge-refunded' },
};

// Thẻ hiển thị và xử lý thanh toán của đơn hàng (QR chuyển khoản, cổng online hoặc COD)
export default function PaymentCard({ orderId, onPaymentUpdate }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [msg, setMsg] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);

  const handleCopy = async (text, fieldKey) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Gọi API lấy danh sách giao dịch thanh toán của đơn hàng
  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await paymentService.getOrderPayments(orderId);
      if (res.success && res.data) {
        setPayments(res.data);
      }
    } catch (err) {
      console.error('Lỗi khi tải thông tin thanh toán:', err);
    } finally {
      setLoading(false);
    }
  };

  // Đếm ngược thời gian hết hạn chuyển khoản ngân hàng (tự cập nhật khi hết giờ)
  useEffect(() => {
    if (orderId) {
      fetchPayments();
    }
  }, [orderId]);

  const activePayment = payments.length > 0 ? payments[0] : null;

  // Đếm ngược thời gian hết hạn chuyển khoản ngân hàng (tự cập nhật khi hết giờ)
  useEffect(() => {
    if (
      !activePayment ||
      activePayment.method !== 'BANK_TRANSFER' ||
      activePayment.status !== 'PENDING'
    ) {
      setRemainingSeconds(null);
      return;
    }

    const expiryMs = activePayment.expires_at
      ? new Date(activePayment.expires_at).getTime()
      : new Date(activePayment.created_at).getTime() + 20 * 60 * 1000;

    let expiredTriggered = false;
    const updateRemaining = () => {
      const diffSec = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setRemainingSeconds(diffSec);
      if (diffSec === 0 && !expiredTriggered) {
        expiredTriggered = true;
        fetchPayments();
        if (onPaymentUpdate) onPaymentUpdate();
      }
    };

    updateRemaining();
    const timer = setInterval(updateRemaining, 1000);
    return () => clearInterval(timer);
  }, [activePayment?.id, activePayment?.status, activePayment?.method, activePayment?.expires_at, activePayment?.created_at]);

  const formatCountdown = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Gửi yêu cầu mô phỏng/xác nhận thanh toán (PAY hoặc FAIL)
  const handleProcess = async (action) => {
    if (!activePayment) return;
    setProcessing(true);
    setMsg(null);
    try {
      const res = await paymentService.processPayment(activePayment.id, {
        action,
        transaction_reference: `TXN-SIM-${Date.now()}`
      });
      if (res.success) {
        setMsg({ type: 'success', text: action === 'PAY' ? 'Thanh toán thành công!' : 'Đã cập nhật trạng thái thanh toán.' });
        await fetchPayments();
        if (onPaymentUpdate) onPaymentUpdate();
      } else {
        setMsg({ type: 'error', text: res.error?.message || 'Xử lý thanh toán thất bại.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Lỗi kết nối khi xử lý thanh toán.' });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="payment-card-loading">
        <RefreshCw size={20} className="spin-icon" /> Đang tải thông tin thanh toán...
      </div>
    );
  }

  if (!activePayment) {
    return (
      <div className="payment-card">
        <h3 className="payment-card-title"><CreditCard size={18} /> Thông tin thanh toán</h3>
        <p className="payment-empty-text">Chưa khởi tạo bản ghi thanh toán cho đơn hàng này.</p>
      </div>
    );
  }

  const methodMeta = METHOD_LABELS[activePayment.method] || METHOD_LABELS.COD;
  const statusBadge = STATUS_BADGES[activePayment.status] || STATUS_BADGES.PENDING;
  const MethodIcon = methodMeta.icon;

  return (
    <div className="payment-card">
      <div className="payment-card-header">
        <h3 className="payment-card-title">
          <MethodIcon size={20} /> {methodMeta.title}
        </h3>
        <span className={`payment-status-badge ${statusBadge.class}`}>
          {statusBadge.label}
        </span>
      </div>

      <div className="payment-details-list">
        <div className="payment-detail-row">
          <span className="detail-label">Số tiền thanh toán:</span>
          <ProductPrice price={activePayment.amount} className="payment-detail-amount" />
        </div>
        <div className="payment-detail-row">
          <span className="detail-label">Phương thức:</span>
          <span className="detail-value">{methodMeta.title}</span>
        </div>
        {activePayment.transaction_reference && (
          <div className="payment-detail-row">
            <span className="detail-label">Mã giao dịch:</span>
            <span className="detail-value code-font">{activePayment.transaction_reference}</span>
          </div>
        )}
        {activePayment.paid_at && (
          <div className="payment-detail-row">
            <span className="detail-label">Thời gian thanh toán:</span>
            <span className="detail-value">{new Date(activePayment.paid_at).toLocaleString('vi-VN')}</span>
          </div>
        )}
      </div>

      {msg && (
        <div className={`payment-alert payment-alert-${msg.type}`}>
          {msg.type === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
          {msg.text}
        </div>
      )}

      {/* PENDING ACTIONS FOR BANK_TRANSFER */}
      {activePayment.status === 'PENDING' && activePayment.method === 'BANK_TRANSFER' && (
        <div className="payment-qr-section">
          {remainingSeconds !== null && (
            <div className={`payment-countdown-banner ${remainingSeconds <= 120 ? 'is-urgent' : ''}`}>
              <span className="countdown-label">
                <Clock size={14} />
                <span>Tự hủy đơn nếu chưa chuyển khoản sau</span>
              </span>
              <strong className="countdown-timer">{formatCountdown(remainingSeconds)}</strong>
            </div>
          )}
          <div className="qr-box">
            <div className="qr-frame">
              <img
                src={vietqrImage}
                alt="Mã QR chuyển khoản ngân hàng GOOD COFFEE"
                style={{ width: '132px', height: '132px', objectFit: 'contain', display: 'block' }}
              />
            </div>
            <p className="qr-hint">Quét mã QR VietQR để thanh toán</p>
          </div>
          <div className="bank-info-box">
            <h4 className="bank-info-heading">Thông tin chuyển khoản</h4>
            <div className="bank-info-rows">
              <div className="bank-info-row">
                <span className="bank-info-label">Ngân hàng</span>
                <span className="bank-info-val">MBBank (MB)</span>
              </div>
              <div className="bank-info-row">
                <span className="bank-info-label">Số tài khoản</span>
                <span className="bank-info-val bank-info-copyable">
                  <span className="code-font">2211200599</span>
                  <button
                    type="button"
                    className="btn-copy-inline"
                    onClick={() => handleCopy('2211200599', 'acc')}
                    title="Sao chép số tài khoản"
                    aria-label="Sao chép số tài khoản"
                  >
                    {copiedField === 'acc' ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </span>
              </div>
              <div className="bank-info-row">
                <span className="bank-info-label">Chủ tài khoản</span>
                <span className="bank-info-val">NGUYEN VAN CHUNG</span>
              </div>
              <div className="bank-info-row">
                <span className="bank-info-label">Nội dung</span>
                <span className="bank-info-val bank-info-copyable">
                  <span className="code-font bank-memo-pill">CAFE #{orderId}</span>
                  <button
                    type="button"
                    className="btn-copy-inline"
                    onClick={() => handleCopy(`CAFE #${orderId}`, 'memo')}
                    title="Sao chép nội dung chuyển khoản"
                    aria-label="Sao chép nội dung chuyển khoản"
                  >
                    {copiedField === 'memo' ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </span>
              </div>
            </div>
            <div className="payment-action-buttons">
              <button
                type="button"
                className="btn-accent btn-sm payment-confirm-btn"
                onClick={() => handleProcess('PAY')}
                disabled={processing}
              >
                {processing ? 'Đang xử lý...' : 'Xác nhận đã chuyển khoản'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PENDING ACTIONS FOR ONLINE GATEWAY SIMULATION */}
      {activePayment.status === 'PENDING' && activePayment.method === 'ONLINE' && (
        <div className="payment-gateway-sim">
          <div className="gateway-sim-header">
            <ShieldCheck size={20} color="#2b9348" />
            <span>Mock Gateway Portal Sandbox</span>
          </div>
          <p className="sim-desc">Mô phỏng cổng thanh toán trực tuyến bảo mật. Nhấn nút bên dưới để thử nghiệm thành công/thất bại.</p>
          <div className="payment-action-buttons">
            <button
              className="btn-primary btn-sm"
              onClick={() => handleProcess('PAY')}
              disabled={processing}
            >
              {processing ? 'Đang xử lý...' : 'Thanh toán thành công'}
            </button>
            <button
              className="btn-danger btn-sm"
              onClick={() => handleProcess('FAIL')}
              disabled={processing}
            >
              {processing ? 'Đang xử lý...' : 'Giả lập Thất bại'}
            </button>
          </div>
        </div>
      )}

      {/* COD NOTE */}
      {activePayment.method === 'COD' && activePayment.status === 'PENDING' && (
        <p className="cod-note">
          <Info size={16} />
          <span>Quý khách vui lòng chuẩn bị đúng số tiền <ProductPrice price={activePayment.amount} /> khi nhận hàng.</span>
        </p>
      )}
    </div>
  );
}
