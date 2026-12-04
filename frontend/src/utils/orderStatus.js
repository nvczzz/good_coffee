import { Clock, ClipboardCheck, Coffee, BellRing, PackageCheck, XCircle } from 'lucide-react';

// Cấu hình nhãn, màu badge, icon và bước tiến trình dùng chung cho mọi trạng thái đơn hàng
export const ORDER_STATUS_META = {
  PENDING:   { label: 'Chờ xác nhận',     color: 'status-pending',   Icon: Clock,          step: 1 },
  CONFIRMED: { label: 'Đã xác nhận',      color: 'status-confirmed', Icon: ClipboardCheck, step: 2 },
  PREPARING: { label: 'Đang pha chế',     color: 'status-preparing', Icon: Coffee,         step: 3 },
  READY:     { label: 'Sẵn sàng phục vụ', color: 'status-ready',     Icon: BellRing,       step: 4 },
  COMPLETED: { label: 'Hoàn thành',       color: 'status-completed', Icon: PackageCheck,   step: 5 },
  CANCELLED: { label: 'Đã huỷ',           color: 'status-cancelled', Icon: XCircle,        step: 0 },
};
