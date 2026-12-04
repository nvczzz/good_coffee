// Định dạng tiền VNĐ (ví dụ: 45.000 đ)
export function formatVND(amount) {
  return `${Number(amount || 0).toLocaleString('vi-VN')} đ`;
}

// Định dạng ngày giờ theo chuẩn Việt Nam
export function formatDateTimeVN(dateStr, options) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('vi-VN', options);
}
