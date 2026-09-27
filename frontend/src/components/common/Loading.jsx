import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading({ message = 'Đang tải dữ liệu...' }) {
  return (
    <div className="state-container loading-state" role="status">
      <Loader2 className="spinner-icon" size={36} />
      <p>{message}</p>
    </div>
  );
}
