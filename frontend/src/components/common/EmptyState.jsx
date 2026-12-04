import React from 'react';
import { Coffee } from 'lucide-react';

// Hiển thị trạng thái rỗng kèm nút hành động tùy chọn
export default function EmptyState({
  title = 'Chưa có dữ liệu',
  message = 'Không tìm thấy sản phẩm nào khớp với tiêu chí tìm kiếm.',
  actionText,
  onAction
}) {
  return (
    <div className="state-container empty-state">
      <Coffee size={44} className="state-icon empty-icon" />
      <h3>{title}</h3>
      <p>{message}</p>
      {actionText && onAction && (
        <button onClick={onAction} className="btn-secondary">
          {actionText}
        </button>
      )}
    </div>
  );
}
