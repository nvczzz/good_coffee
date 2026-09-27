import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ShieldCheck, Database, Server, Smartphone } from 'lucide-react';

export default function HomePage() {
  return (
    <div>
      <section className="hero-card">
        <Coffee size={48} color="#faedcd" style={{ marginBottom: '1rem' }} />
        <h1 className="hero-title">Hệ Thống Đặt Hàng Tại Quán Cà Phê</h1>
        <p className="hero-subtitle">
          Nền tảng đặt cà phê hiện đại. Kiến trúc chuẩn mực kết nối React SPA, Python REST API và MySQL Database.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/menu" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <Coffee size={20} /> Khám Phá Thực Đơn
          </Link>
          <Link to="/health" className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            API Health
          </Link>
        </div>

      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-title">
            <Smartphone color="#6f4e37" size={24} />
            Frontend React SPA
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            Xây dựng với React, định hướng Mobile-first, quản lý client state, UI responsive và giao tiếp API qua HTTP/JSON.
          </p>
        </div>

        <div className="card">
          <div className="card-title">
            <Server color="#6f4e37" size={24} />
            Python REST API
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            Django REST Framework đảm nhận Business Logic, Validation, Authentication, và bảo mật hệ thống.
          </p>
        </div>

        <div className="card">
          <div className="card-title">
            <Database color="#6f4e37" size={24} />
            MySQL Database
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            Nguồn dữ liệu đáng tin cậy duy nhất (Source of Truth), lưu trữ thực thể người dùng, sản phẩm, giỏ hàng và đơn hàng.
          </p>
        </div>
      </section>

      <div className="card" style={{ marginTop: '1.5rem', background: '#faf0ca', borderColor: '#f4d35e' }}>
        <div className="card-title" style={{ color: '#0d3b66' }}>
          <ShieldCheck size={24} /> Quyền hạn & Bảo mật Kiến trúc
        </div>
        <ul style={{ paddingLeft: '1.25rem', color: '#0d3b66', lineHeight: '1.7', fontSize: '0.95rem' }}>
          <li>React tuyệt đối không kết nối trực tiếp đến MySQL.</li>
          <li>Giá đơn hàng và tổng tiền được xác thực & tính toán hoàn toàn phía Backend.</li>
          <li>Phân quyền CUSTOMER và ADMIN được kiểm tra nghiêm ngặt tại Python Backend.</li>
        </ul>
      </div>
    </div>
  );
}
