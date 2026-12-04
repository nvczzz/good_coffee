import React from 'react';
import { Star, X, AlertCircle } from 'lucide-react';
import { getProductImage } from '../../utils/product.js';

// Hộp thoại gửi đánh giá sản phẩm (chọn sao + thông tin người đánh giá)
export default function ReviewModal({
  isOpen,
  onClose,
  product,
  ratingLabels,
  rating,
  setRating,
  hoverRating,
  setHoverRating,
  activeStar,
  formError,
  reviewerName,
  setReviewerName,
  reviewerPhone,
  setReviewerPhone,
  reviewerEmail,
  setReviewerEmail,
  comment,
  setComment,
  submitting,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="review-modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="review-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
      >
        <div className="review-modal-header">
          <h3 id="review-modal-title" className="review-modal-title">
            Đánh giá sản phẩm
          </h3>
          <button
            type="button"
            className="review-modal-close"
            onClick={onClose}
            aria-label="Đóng hộp thoại đánh giá"
          >
            <X size={20} />
          </button>
        </div>

        <div className="review-modal-product">
          <img
            src={getProductImage(product)}
            alt={product.name}
            className="review-modal-thumb"
          />
          <span className="review-modal-product-name">{product.name}</span>
        </div>

        <form onSubmit={onSubmit} className="review-modal-form" noValidate>
          <div className="review-star-picker-wrap">
            <div className="review-star-picker" role="radiogroup" aria-label="Chọn số sao">
              {[1, 2, 3, 4, 5].map((st) => (
                <button
                  key={st}
                  type="button"
                  role="radio"
                  aria-checked={rating === st}
                  aria-label={`${st} sao - ${ratingLabels[st]}`}
                  className={`review-star-btn ${st <= activeStar ? 'is-lit' : ''}`}
                  onMouseEnter={() => setHoverRating(st)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(st)}
                >
                  <Star size={32} fill={st <= activeStar ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
            <span className="review-star-caption">{ratingLabels[activeStar]}</span>
          </div>

          {formError && (
            <div className="auth-error" role="alert" style={{ marginBottom: 0 }}>
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          <div className="review-modal-grid-2">
            <input
              type="text"
              className="review-modal-input"
              placeholder="Nhập họ và tên"
              aria-label="Họ và tên"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              disabled={submitting}
              required
            />
            <input
              type="tel"
              className="review-modal-input"
              placeholder="Nhập số điện thoại"
              aria-label="Số điện thoại"
              value={reviewerPhone}
              onChange={(e) => setReviewerPhone(e.target.value)}
              disabled={submitting}
            />
          </div>

          <input
            type="email"
            className="review-modal-input"
            placeholder="Nhập email (Không bắt buộc)"
            aria-label="Email (không bắt buộc)"
            value={reviewerEmail}
            onChange={(e) => setReviewerEmail(e.target.value)}
            disabled={submitting}
          />

          <textarea
            className="review-modal-textarea"
            rows={4}
            placeholder="Nhập nội dung đánh giá (Vui lòng gõ tiếng Việt có dấu)..."
            aria-label="Nội dung đánh giá"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={submitting}
            required
          />

          <button type="submit" className="review-modal-submit" disabled={submitting}>
            {submitting ? 'Đang gửi...' : 'Gửi'}
          </button>
        </form>
      </div>
    </div>
  );
}
