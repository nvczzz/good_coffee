import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Heart, ArrowRight, Info } from 'lucide-react';

export default function FavoritesPage() {
  return (
    <div className="account-subpage-container">
      {/* Breadcrumb Navigation */}
      <nav className="account-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">Trang chủ</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item">Tài khoản</span>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item active">Yêu thích</span>
      </nav>

      {/* Header Title Block */}
      <div className="account-subpage-header">
        <h1 className="account-subpage-title">Sản phẩm yêu thích</h1>
        <p className="account-subpage-subtitle">Những món cà phê bạn đã lưu để thưởng thức sau tại GOOD COFFEE.</p>
      </div>

      {/* Backend requirement notice tag */}
      <div className="backend-requirement-notice">
        <Info size={16} className="notice-icon" />
        <span>Backend hiện tại chưa hỗ trợ API lưu sản phẩm yêu thích (Wishlist).</span>
      </div>

      {/* Empty State */}
      <div className="account-empty-box">
        <div className="empty-state-icon empty-state-heart">
          <Heart size={38} />
        </div>
        <h3 className="empty-state-title">Bạn chưa có sản phẩm yêu thích</h3>
        <p className="empty-state-desc">Khám phá danh mục sản phẩm cà phê hảo hạng và bổ sung vào danh sách yêu thích của bạn.</p>
        <Link to="/menu" className="btn-accent btn-md">
          Khám phá thực đơn <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
