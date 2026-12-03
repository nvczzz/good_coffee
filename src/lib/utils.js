export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount || 0);
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const ORDER_STATUS_MAP = {
  pending: {
    label: 'Chờ xác nhận',
    color: 'bg-amber-100 text-amber-800 border-amber-300',
    step: 1,
    description: 'Đơn hàng đang chờ nhân viên tiếp nhận',
  },
  preparing: {
    label: 'Đang pha chế',
    color: 'bg-blue-100 text-blue-800 border-blue-300',
    step: 2,
    description: 'Barista đang chăm chút tách cà phê của bạn',
  },
  ready: {
    label: 'Sẵn sàng',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    step: 3,
    description: 'Món nước đã sẵn sàng để phục vụ!',
  },
  completed: {
    label: 'Hoàn thành',
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    step: 4,
    description: 'Đơn hàng đã hoàn thành',
  },
  cancelled: {
    label: 'Đã hủy',
    color: 'bg-rose-100 text-rose-800 border-rose-300',
    step: 0,
    description: 'Đơn hàng đã bị hủy',
  },
};
