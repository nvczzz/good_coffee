import React, { useState, useEffect, useCallback } from 'react';
import { Star, X, CheckCircle, AlertCircle } from 'lucide-react';
import productService from '../../services/productService.js';
import { getProductImage } from './ProductCard.jsx';
import { useAuth } from '../../hooks/useAuth.js';

const RATING_LABELS = {
  1: 'Rất tệ',
  2: 'Không hài lòng',
  3: 'Bình thường',
  4: 'Hài lòng',
  5: 'Tuyệt vời',
};

const POLL_INTERVAL_MS = 5000;

function formatRelativeTime(isoDate, nowMs) {
  if (!isoDate) return '';
  const created = new Date(isoDate).getTime();
  if (Number.isNaN(created)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - created) / 1000));
  if (diffSec < 45) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1 ngày trước';
  if (diffDays < 30) return `${diffDays} ngày trước`;
  return new Date(created).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProductReviewsSection({ product, onSummaryChange }) {
  const { user } = useAuth();

  const [summary, setSummary] = useState({
    total_reviews: 0,
    average_rating: 0,
    breakdown: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
  });
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState('newest');
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Review Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerPhone, setReviewerPhone] = useState('');
  const [reviewerEmail, setReviewerEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  // Inline Reply state
  const [replyingReviewId, setReplyingReviewId] = useState(null);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyComment, setReplyComment] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState('');

  const loadReviews = useCallback(
    async ({ silent = false } = {}) => {
      if (!product?.id) return;
      if (!silent) setLoading(true);
      const res = await productService.getProductReviews(product.id, { sort: sortOrder });
      if (res.success && res.data) {
        setSummary(res.data.summary);
        setReviews(res.data.items || []);
        onSummaryChange?.(res.data.summary);
      }
      if (!silent) setLoading(false);
    },
    [product?.id, sortOrder, onSummaryChange]
  );

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  // Silent real-time sync in background across tabs & sessions
  useEffect(() => {
    if (!product?.id) return undefined;

    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadReviews({ silent: true });
      }
    }, POLL_INTERVAL_MS);

    const timeTicker = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadReviews({ silent: true });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('good_coffee_reviews');
      channel.onmessage = (event) => {
        if (String(event.data?.productId) === String(product.id)) {
          loadReviews({ silent: true });
        }
      };
    }

    return () => {
      window.clearInterval(pollTimer);
      window.clearInterval(timeTicker);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (channel) channel.close();
    };
  }, [product?.id, loadReviews]);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isModalOpen]);

  const broadcastUpdate = () => {
    if (typeof BroadcastChannel !== 'undefined' && product?.id) {
      const channel = new BroadcastChannel('good_coffee_reviews');
      channel.postMessage({ productId: product.id });
      channel.close();
    }
  };

  const openReviewModal = () => {
    setFormError('');
    setRating(5);
    setHoverRating(0);
    setComment('');
    if (user) {
      setReviewerName((prev) => prev || user.name || '');
      setReviewerPhone((prev) => prev || user.phone || '');
      setReviewerEmail((prev) => prev || user.email || '');
    }
    setIsModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!reviewerName.trim() || reviewerName.trim().length < 2) {
      setFormError('Vui lòng nhập họ và tên (ít nhất 2 ký tự).');
      return;
    }
    if (!comment.trim() || comment.trim().length < 3) {
      setFormError('Vui lòng nhập nội dung đánh giá (ít nhất 3 ký tự).');
      return;
    }

    setSubmitting(true);
    const res = await productService.createProductReview(product.id, {
      reviewer_name: reviewerName.trim(),
      reviewer_phone: reviewerPhone.trim(),
      reviewer_email: reviewerEmail.trim(),
      rating,
      comment: comment.trim(),
    });
    setSubmitting(false);

    if (res.success && res.data) {
      setSummary(res.data.summary);
      onSummaryChange?.(res.data.summary);
      setIsModalOpen(false);
      setSubmitSuccess('Cảm ơn bạn đã gửi đánh giá!');
      window.setTimeout(() => setSubmitSuccess(''), 3500);
      await loadReviews({ silent: true });
      broadcastUpdate();
    } else {
      setFormError(res.error?.message || 'Không thể gửi đánh giá. Vui lòng thử lại.');
    }
  };

  const handleOpenReply = (reviewId) => {
    if (replyingReviewId === reviewId) {
      setReplyingReviewId(null);
      return;
    }
    setReplyError('');
    setReplyComment('');
    if (user?.name) {
      setReplyAuthor((prev) => prev || user.name);
    }
    setReplyingReviewId(reviewId);
  };

  const handleSubmitReply = async (e, reviewId) => {
    e.preventDefault();
    setReplyError('');

    if (!replyAuthor.trim() || replyAuthor.trim().length < 2) {
      setReplyError('Vui lòng nhập tên của bạn (ít nhất 2 ký tự).');
      return;
    }
    if (!replyComment.trim() || replyComment.trim().length < 2) {
      setReplyError('Vui lòng nhập nội dung trả lời.');
      return;
    }

    setReplySubmitting(true);
    const res = await productService.createReviewReply(product.id, reviewId, {
      author_name: replyAuthor.trim(),
      comment: replyComment.trim(),
    });
    setReplySubmitting(false);

    if (res.success) {
      setReplyingReviewId(null);
      setReplyComment('');
      await loadReviews({ silent: true });
      broadcastUpdate();
    } else {
      setReplyError(res.error?.message || 'Không thể gửi trả lời. Vui lòng thử lại.');
    }
  };

  const activeStar = hoverRating || rating;
  const totalReviews = summary.total_reviews || 0;
  const averageDisplay = totalReviews > 0 ? summary.average_rating.toFixed(1) : '0.0';

  return (
    <section className="reviews-standalone-section" aria-label="Đánh giá sản phẩm">
      <div className="reviews-section-header">
        <h2 className="reviews-section-title">
          Đánh giá sản phẩm{' '}
          <span className="reviews-count-muted">({totalReviews} đánh giá)</span>
        </h2>
      </div>

      {submitSuccess && (
        <div className="added-notice-banner" role="status">
          <CheckCircle size={18} />
          <span>{submitSuccess}</span>
        </div>
      )}

      {/* Summary Row matching reference: Left score + CTA, Right 5-star breakdown */}
      <div className="reviews-summary-card">
        <div className="rating-score-box">
          <span className="rating-score-caption">Trung bình</span>
          <div className="rating-score-headline">
            <span className="rating-score-number">{averageDisplay}</span>
            <Star size={24} className="rating-score-star" fill="currentColor" />
          </div>
          <button type="button" className="btn-write-review" onClick={openReviewModal}>
            Gửi đánh giá
          </button>
        </div>

        <div className="rating-progress-list">
          {[5, 4, 3, 2, 1].map((st) => {
            const count = summary.breakdown?.[String(st)] || 0;
            const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
            return (
              <div key={st} className="rating-progress-row">
                <div className="rating-mini-stars" aria-label={`${st} sao`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={13}
                      className={i <= st ? 'mini-star-lit' : 'mini-star-dim'}
                      fill="currentColor"
                    />
                  ))}
                </div>
                <div className="rating-progress-track">
                  <div className="rating-progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="rating-progress-count">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar: Mới nhất / Cũ nhất only */}
      <div className="reviews-filter-bar">
        <span className="reviews-filter-label">Lọc theo:</span>
        <div className="reviews-filter-pills">
          <button
            type="button"
            className={`review-filter-pill ${sortOrder === 'newest' ? 'active' : ''}`}
            onClick={() => setSortOrder('newest')}
          >
            Mới nhất
          </button>
          <button
            type="button"
            className={`review-filter-pill ${sortOrder === 'oldest' ? 'active' : ''}`}
            onClick={() => setSortOrder('oldest')}
          >
            Cũ nhất
          </button>
        </div>
      </div>

      {/* Threaded Reviews + Replies */}
      {loading ? (
        <p className="reviews-empty-text">Đang tải đánh giá...</p>
      ) : reviews.length === 0 ? (
        <div className="reviews-empty-card">
          <p className="reviews-empty-text">
            Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ cảm nhận về thức uống này!
          </p>
        </div>
      ) : (
        <div className="reviews-thread-list">
          {reviews.map((rev) => {
            const replies = rev.replies || [];
            const isReplying = replyingReviewId === rev.id;
            const hasChildren = replies.length > 0 || isReplying;

            return (
              <article key={rev.id} className="review-thread-item">
                <div className="review-node">
                  <div className="review-avatar-col">
                    <div className="review-avatar-badge">{getInitials(rev.reviewer_name)}</div>
                    {hasChildren && <div className="review-thread-line" aria-hidden="true" />}
                  </div>

                  <div className="review-node-body">
                    <div className="review-author-row">
                      <strong className="review-author-name">{rev.reviewer_name}</strong>
                      {rev.is_verified_purchase && (
                        <span className="review-verified-tag">✓ Đã mua hàng</span>
                      )}
                    </div>

                    <div className="review-inline-rating" aria-label={`${rev.rating} sao`}>
                      <span>{rev.rating}</span>
                      <Star size={13} fill="currentColor" />
                    </div>

                    <p className="review-comment-body">{rev.comment}</p>

                    <div className="review-meta-actions">
                      <time className="review-time-text" dateTime={rev.created_at}>
                        {formatRelativeTime(rev.created_at, nowMs)}
                      </time>
                      <span className="review-meta-dot" aria-hidden="true">•</span>
                      <button
                        type="button"
                        className="review-reply-link"
                        onClick={() => handleOpenReply(rev.id)}
                      >
                        Trả lời
                      </button>
                    </div>
                  </div>
                </div>

                {/* Nested Replies */}
                {hasChildren && (
                  <div className="review-replies-wrap">
                    {replies.map((rep) => (
                      <div key={rep.id} className="review-reply-node">
                        <div className="review-reply-connector" aria-hidden="true" />
                        <div
                          className={`review-avatar-badge review-avatar-badge--sm ${
                            rep.is_staff_reply ? 'is-staff' : ''
                          }`}
                        >
                          {rep.is_staff_reply ? 'GC' : getInitials(rep.author_name)}
                        </div>
                        <div className="review-node-body">
                          <div className="review-author-row">
                            <strong className="review-author-name">{rep.author_name}</strong>
                            {rep.is_staff_reply && (
                              <span className="review-staff-badge">Quản trị viên</span>
                            )}
                          </div>
                          <p className="review-comment-body">{rep.comment}</p>
                          <div className="review-meta-actions">
                            <time className="review-time-text" dateTime={rep.created_at}>
                              {formatRelativeTime(rep.created_at, nowMs)}
                            </time>
                            <span className="review-meta-dot" aria-hidden="true">•</span>
                            <button
                              type="button"
                              className="review-reply-link"
                              onClick={() => handleOpenReply(rev.id)}
                            >
                              Trả lời
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {isReplying && (
                      <form
                        className="review-inline-reply-form"
                        onSubmit={(e) => handleSubmitReply(e, rev.id)}
                      >
                        {replyError && (
                          <p className="field-error-text" role="alert">
                            {replyError}
                          </p>
                        )}
                        <input
                          type="text"
                          className="review-modal-input"
                          placeholder="Nhập họ và tên của bạn"
                          aria-label="Họ và tên người trả lời"
                          value={replyAuthor}
                          onChange={(e) => setReplyAuthor(e.target.value)}
                          disabled={replySubmitting}
                          required
                        />
                        <textarea
                          className="review-modal-textarea"
                          rows={2}
                          placeholder={`Trả lời ${rev.reviewer_name}...`}
                          aria-label="Nội dung trả lời"
                          value={replyComment}
                          onChange={(e) => setReplyComment(e.target.value)}
                          disabled={replySubmitting}
                          required
                        />
                        <div className="review-inline-reply-actions">
                          <button
                            type="button"
                            className="btn-ghost btn-sm"
                            onClick={() => setReplyingReviewId(null)}
                            disabled={replySubmitting}
                          >
                            Hủy
                          </button>
                          <button
                            type="submit"
                            className="btn-accent btn-sm"
                            disabled={replySubmitting}
                          >
                            {replySubmitting ? 'Đang gửi...' : 'Gửi trả lời'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Review Submission Modal */}
      {isModalOpen && (
        <div
          className="review-modal-overlay"
          onClick={() => setIsModalOpen(false)}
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
                onClick={() => setIsModalOpen(false)}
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

            <form onSubmit={handleSubmitReview} className="review-modal-form" noValidate>
              <div className="review-star-picker-wrap">
                <div className="review-star-picker" role="radiogroup" aria-label="Chọn số sao">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      key={st}
                      type="button"
                      role="radio"
                      aria-checked={rating === st}
                      aria-label={`${st} sao - ${RATING_LABELS[st]}`}
                      className={`review-star-btn ${st <= activeStar ? 'is-lit' : ''}`}
                      onMouseEnter={() => setHoverRating(st)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(st)}
                    >
                      <Star size={32} fill={st <= activeStar ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
                <span className="review-star-caption">{RATING_LABELS[activeStar]}</span>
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
      )}
    </section>
  );
}
