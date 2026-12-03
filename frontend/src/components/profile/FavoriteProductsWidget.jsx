import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, Info } from 'lucide-react';

export default function FavoriteProductsWidget() {
  return (
    <section className="profile-section-card" id="favorites-section">
      <div className="section-card-header">
        <div className="header-title-group">
          <div className="section-icon-badge">
            <Heart size={18} />
          </div>
          <div>
            <h2 className="section-title">Sản phẩm yêu thích</h2>
            <p className="section-subtitle">Danh sách các món cà phê yêu thích của bạn</p>
          </div>
        </div>
      </div>

      <div className="backend-requirement-notice">
        <Info size={16} className="notice-icon" />
        <span>Backend chưa hỗ trợ tính năng lưu sản phẩm yêu thích (Wishlist).</span>
      </div>

      <div className="empty-state-box">
        <div className="empty-state-icon empty-state-heart">
          <Heart size={36} />
        </div>
        <h3 className="empty-state-title">Bạn chưa có sản phẩm yêu thích</h3>
        <p className="empty-state-desc">Khám phá các sản phẩm cà phê hảo hạng và bổ sung vào danh sách yêu thích của bạn.</p>
        <Link to="/menu" className="btn-secondary btn-md">
          Khám phá thực đơn <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
