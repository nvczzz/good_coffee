import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

// Hiển thị thông báo lỗi tải dữ liệu kèm nút thử lại
export default function ErrorState({
  title = 'Không thể tải dữ liệu',
  message = 'Đã có lỗi xảy ra trong quá trình lấy thông tin từ hệ thống.',
  onRetry
}) {
  return (
    <div className="state-container error-state">
      <AlertTriangle size={40} className="state-icon error-icon" />
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary retry-btn">
          <RefreshCw size={16} /> Thử lại
        </button>
      )}
    </div>
  );
}
