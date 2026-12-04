import React from 'react';
import { Clock, ClipboardCheck, Coffee, BellRing, PackageCheck, XCircle } from 'lucide-react';

// Các bước tiến trình chuẩn của một đơn hàng
const STEPS = [
  { key: 'PENDING', title: 'Chờ xác nhận', desc: 'Đơn hàng vừa được khởi tạo và chờ nhà hàng xác nhận', icon: Clock },
  { key: 'CONFIRMED', title: 'Đã xác nhận', desc: 'Đơn hàng đã được xác nhận & chờ pha chế', icon: ClipboardCheck },
  { key: 'PREPARING', title: 'Đang pha chế', desc: 'Barista đang chuẩn bị đồ uống của bạn', icon: Coffee },
  { key: 'READY', title: 'Sẵn sàng phục vụ', desc: 'Đồ uống đã xong, sẵn sàng giao / lấy', icon: BellRing },
  { key: 'COMPLETED', title: 'Hoàn thành', desc: 'Đơn hàng đã được giao thành công', icon: PackageCheck },
];

const STEP_ORDER = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED'];

// Hiển thị thanh tiến trình trạng thái đơn hàng (hoặc thông báo nếu đã hủy)
export default function OrderStatusTimeline({ status, updatedAt }) {
  if (status === 'CANCELLED') {
    return (
      <div className="status-timeline-cancelled">
        <div className="cancelled-header">
          <XCircle size={24} className="cancelled-icon" />
          <div>
            <h3 className="cancelled-title">Đơn hàng đã bị hủy</h3>
            <p className="cancelled-desc">
              Đơn hàng này đã được chuyển sang trạng thái Hủy. Nếu bạn cần hỗ trợ, vui lòng liên hệ nhân viên cửa hàng.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = STEP_ORDER.indexOf(status);

  return (
    <div className="order-status-timeline-container">
      <h3 className="timeline-heading">
        <Coffee size={18} /> Tiến trình đơn hàng
      </h3>

      <div className="timeline-steps">
        {STEPS.map((step, idx) => {
          const StepIcon = step.icon;
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isUpcoming = idx > currentIndex;

          let stepClass = 'timeline-step';
          if (isDone) stepClass += ' step-done';
          if (isCurrent) stepClass += ' step-current';
          if (isUpcoming) stepClass += ' step-upcoming';

          return (
            <div key={step.key} className={stepClass}>
              <div className="step-icon-wrap">
                <StepIcon size={20} />
              </div>
              <div className="step-content">
                <span className="step-title">{step.title}</span>
                <span className="step-desc">{step.desc}</span>
                {isCurrent && updatedAt && (
                  <span className="step-timestamp">
                    Cập nhật: {new Date(updatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
              {idx < STEPS.length - 1 && <div className="step-connector" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
