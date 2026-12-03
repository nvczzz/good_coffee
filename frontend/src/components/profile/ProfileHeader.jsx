import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, UserCheck } from 'lucide-react';

export default function ProfileHeader({ title = 'Tài khoản của tôi', subtitle = 'Quản lý thông tin và trải nghiệm của bạn tại GOOD COFFEE.' }) {
  return (
    <header className="profile-header-wrapper">
      {/* Breadcrumb Navigation */}
      <nav className="profile-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">Trang chủ</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span className="breadcrumb-item active" aria-current="page">Tài khoản</span>
      </nav>

      {/* Title & Subtitle */}
      <div className="profile-title-block">
        <div className="profile-title-badge">
          <UserCheck size={20} className="title-icon" />
        </div>
        <div>
          <h1 className="profile-title">{title}</h1>
          <p className="profile-subtitle">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
