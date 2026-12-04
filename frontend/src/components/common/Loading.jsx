import React from 'react';
import { Loader2 } from 'lucide-react';

// Hiển thị biểu tượng xoay và thông báo đang tải dữ liệu
export default function Loading({ message = 'Đang tải dữ liệu...' }) {
  return (
    <div className="state-container loading-state" role="status">
      <Loader2 className="spinner-icon" size={36} />
      <p>{message}</p>
    </div>
  );
}
