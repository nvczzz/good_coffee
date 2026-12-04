import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ArrowRight, Sparkles, Clock, Flame, Award, ChevronRight, Check, Heart } from 'lucide-react';
import categoryService from '../services/categoryService';

// Trang chủ: hiển thị Hero Banner, danh mục nổi bật, câu chuyện thương hiệu và CTA
export default function HomePage() {
  // State lưu danh sách danh mục đang hoạt động
  const [categories, setCategories] = useState([]);

  // Tải danh mục sản phẩm khi vào trang chủ
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await categoryService.getCategories({ status: 'ACTIVE' });
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Error loading home categories:', err);
      }
    }
    loadCategories();
  }, []);

  return (
    <div className="home-page">
      {/* Phần Hero Banner giới thiệu thương hiệu và nút khám phá thực đơn */}
      <section className="hero-cinematic">
        <div className="hero-bg-image" />
        <div className="hero-backdrop-overlay" />
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} className="hero-badge-icon" />
            <span>GOOD COFFEE · GOOD DAY</span>
          </div>

          <h1 className="hero-title-main typography-h1">
            Đánh Thức Vị Giác.<br />Bắt Đầu Ngày Mới.
          </h1>

          <p className="hero-subtitle-motto typography-label">
            Những khoảnh khắc đẹp bắt đầu từ một tách cà phê ngon.
          </p>

          <p className="hero-description typography-body">
            Thưởng thức nghệ thuật pha chế tinh tế hòa quyện từ những hạt cà phê hảo hạng nhất.
            Không gian hiện đại và trải nghiệm gọi món tiện lợi ngay tại bàn.
          </p>

          <div className="hero-actions">
            <Link to="/menu" className="btn-hero-primary typography-button">
              <Coffee size={20} />
              <span>Khám Phá Thực Đơn</span>
              <ArrowRight size={18} />
            </Link>
            <a href="#story" className="btn-hero-secondary typography-button">
              <span>Câu Chuyện Của Chúng Tôi</span>
            </a>
          </div>

          {/* Feature Strip */}
          <div className="hero-features-ribbon">
            <div className="ribbon-item">
              <Flame size={18} className="ribbon-icon" />
              <span>SPECIALTY COFFEE</span>
            </div>
            <div className="ribbon-divider" />
            <div className="ribbon-item">
              <Award size={18} className="ribbon-icon" />
              <span>FRESHLY BREWED</span>
            </div>
            <div className="ribbon-divider" />
            <div className="ribbon-item">
              <Clock size={18} className="ribbon-icon" />
              <span>PREMIUM BEANS</span>
            </div>
          </div>
        </div>
      </section>

      {/* Phần trưng bày 3 danh mục hương vị nổi bật */}
      <section className="home-section category-showcase-section">
        <div className="section-header-cinematic">
          <div>
            <span className="section-subtitle typography-label">HƯƠNG VỊ ĐỘC ĐÁO</span>
            <h2 className="section-title typography-h2">Khám Phá Hương Vị</h2>
          </div>
          <Link to="/menu" className="section-link-more typography-label">
            <span>Đến thực đơn</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="categories-cinematic-grid">
          {categories.length > 0 ? (
            categories.slice(0, 3).map((cat, idx) => {
              const categoryImages = [
                'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
              ];
              const bgImg = categoryImages[idx % categoryImages.length];

              return (
                <Link
                  key={cat.id}
                  to={`/menu?category=${cat.id}`}
                  className="category-cinematic-card"
                  style={{ backgroundImage: `url(${bgImg})` }}
                >
                  <div className="category-card-overlay" />
                  <div className="category-card-content">
                    <div className="category-icon-box">
                      <Coffee size={24} />
                    </div>
                    <h3 className="category-card-title typography-h3">{cat.name}</h3>
                    <p className="category-card-desc typography-label">
                      {cat.description || 'Thức uống được pha chế tỉ mỉ từng giọt chuẩn vị.'}
                    </p>
                    <span className="category-card-cta typography-button">
                      Khám phá <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              );
            })
          ) : (
            <>
              <Link
                to="/menu"
                className="category-cinematic-card"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80)' }}
              >
                <div className="category-card-overlay" />
                <div className="category-card-content">
                  <div className="category-icon-box"><Coffee size={24} /></div>
                  <h3 className="category-card-title typography-h3">Cà Phê Truyền Thống</h3>
                  <p className="category-card-desc typography-label">Cà phê phin nguyên chất đậm đà chuẩn gu Việt.</p>
                  <span className="category-card-cta typography-button">Khám phá <ArrowRight size={16} /></span>
                </div>
              </Link>
              <Link
                to="/menu"
                className="category-cinematic-card"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80)' }}
              >
                <div className="category-card-overlay" />
                <div className="category-card-content">
                  <div className="category-icon-box"><Coffee size={24} /></div>
                  <h3 className="category-card-title typography-h3">Cà Phê Ý / Espresso</h3>
                  <p className="category-card-desc typography-label">Latte, Cappuccino chuẩn phong cách Ý sánh mịn.</p>
                  <span className="category-card-cta typography-button">Khám phá <ArrowRight size={16} /></span>
                </div>
              </Link>
              <Link
                to="/menu"
                className="category-cinematic-card"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80)' }}
              >
                <div className="category-card-overlay" />
                <div className="category-card-content">
                  <div className="category-icon-box"><Coffee size={24} /></div>
                  <h3 className="category-card-title typography-h3">Cà Phê Đặc Biệt</h3>
                  <p className="category-card-desc typography-label">Cà phê muối, cold brew và sáng tạo độc đáo.</p>
                  <span className="category-card-cta typography-button">Khám phá <ArrowRight size={16} /></span>
                </div>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Phần câu chuyện thương hiệu và các điểm nổi bật */}
      <section id="story" className="brand-story-section">
        <div className="brand-story-grid">
          <div className="brand-story-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=80"
              alt="GOOD COFFEE Story"
              className="brand-story-image"
            />
            <div className="brand-story-image-badge">
              <Sparkles size={16} />
              <span>GOOD COFFEE STORY</span>
            </div>
          </div>

          <div className="brand-story-content">
            <span className="story-badge typography-label">CÂU CHUYỆN THƯƠNG HIỆU</span>
            <h2 className="story-title typography-h2">Không chỉ là cà phê. Đó là một khoảnh khắc.</h2>
            <p className="story-text typography-body">
              Tại <strong>GOOD COFFEE</strong>, mỗi hạt cà phê đều chứa đựng một câu chuyện về vùng đất, 
              con người và tình yêu dành cho hương vị nguyên bản. Chúng tôi chọn lọc tỉ mỉ từng hạt Robusta Buôn Ma Thuột 
              và Arabica Cầu Đất, rang xay theo quy trình kiểm soát nhiệt độ nghiêm ngặt để mang tới tách cà phê tròn vị nhất.
            </p>
            
            <div className="brand-highlights">
              <div className="highlight-item typography-body">
                <Check size={18} className="highlight-icon" />
                <span>100% Hạt cà phê chọn lọc nguyên chất</span>
              </div>
              <div className="highlight-item typography-body">
                <Check size={18} className="highlight-icon" />
                <span>Rang xay tươi mới mỗi ngày chuẩn quy trình Barista</span>
              </div>
              <div className="highlight-item typography-body">
                <Check size={18} className="highlight-icon" />
                <span>Trải nghiệm không gian ấm cúng và phong cách phục vụ tận tâm</span>
              </div>
            </div>

            <div className="story-stats">
              <div className="stat-item">
                <span className="stat-number">100%</span>
                <span className="stat-label typography-caption">Hạt Nguyên Chất</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">15+</span>
                <span className="stat-label typography-caption">Công Thức Độc Quyền</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">&lt; 5 Phút</span>
                <span className="stat-label typography-caption">Thời Gian Phục Vụ</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Banner kêu gọi hành động cuối trang */}
      <section className="cta-banner-section">
        <div className="cta-banner-bg" />
        <div className="cta-banner-content">
          <h2 className="cta-banner-title typography-h2">Your perfect coffee is waiting.</h2>
          <p className="cta-banner-subtitle typography-body">
            Những khoảnh khắc đẹp bắt đầu từ một tách cà phê ngon. Khám phá ngay thực đơn đa dạng từ GOOD COFFEE.
          </p>
          <Link to="/menu" className="btn-cta-gold typography-button">
            <span>Khám Phá Thực Đơn</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
