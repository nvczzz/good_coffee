import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, ArrowRight, XCircle, ClipboardCheck, Coffee, BellRing, PackageCheck } from 'lucide-react';
import ProductPrice from '../product/ProductPrice.jsx';

const STATUS_META = {
  PENDING:    { label: 'Chờ xác nhận',  color: 'status-pending',    Icon: Clock },
  CONFIRMED:  { label: 'Đã xác nhận',   color: 'status-confirmed',  Icon: ClipboardCheck },
  PREPARING:  { label: 'Đang pha chế',  color: 'status-preparing',  Icon: Coffee },
  READY:      { label: 'Sẵn sàng phục vụ', color: 'status-ready',   Icon: BellRing },
  COMPLETED:  { label: 'Hoàn thành',    color: 'status-completed',  Icon: PackageCheck },
  CANCELLED:  { label: 'Đã huỷ',        color: 'status-cancelled',  Icon: XCircle },
};

export default function OrderCard({ order, onCancelOrder }) {
  const meta = STATUS_META[order.status] || STATUS_META.PENDING;
  const StatusIcon = meta.Icon;
  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

  return (
    <div className="order-history-card">
      <div className="order-history-card-header">
        <div className="order-history-id-block">
          <Package size={18} className="order-icon" />
          <span className="order-number">Đơn hàng #{order.id}</span>
          <span className="order-date">
            <Clock size={12} /> {new Date(order.created_at).toLocaleString('vi-VN')}
          </span>
        </div>
        <span className={`status-badge ${meta.color}`}>
          <StatusIcon size={13} />
          <span>{meta.label}</span>
        </span>
      </div>

      {/* Items preview snapshot */}
      <div className="order-history-card-items">
        {order.items?.map((item) => (
          <div key={item.id} className="order-history-item-row">
            <span className="item-name">{item.product_name}</span>
            <span className="item-qty">× {item.quantity}</span>
            <ProductPrice price={item.subtotal} className="item-subtotal" />
          </div>
        ))}
      </div>

      <div className="order-history-card-footer">
        <div className="order-history-total">
          <span className="total-label">Tổng tiền:</span>
          <ProductPrice price={order.total_amount} className="total-amount" />
        </div>

        <div className="order-history-actions">
          {canCancel && onCancelOrder && (
            <button
              className="btn-danger btn-sm btn-ghost-danger"
              onClick={() => onCancelOrder(order.id)}
            >
              <XCircle size={14} /> Hủy đơn
            </button>
          )}

          <Link to={`/orders/${order.id}`} className="btn-secondary btn-sm">
            Chi tiết <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
