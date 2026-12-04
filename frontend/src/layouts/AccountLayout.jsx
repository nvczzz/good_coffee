import React from 'react';
import { Outlet } from 'react-router-dom';
import AccountSidebar from '../components/account/AccountSidebar.jsx';
import AccountMobileNav from '../components/account/AccountMobileNav.jsx';

// Layout dùng chung cho khu vực tài khoản cá nhân (gồm sidebar và nội dung trang con)
export default function AccountLayout() {
  return (
    <div className="account-layout-container">
      {/* Mobile Navigation Header */}
      <AccountMobileNav />

      {/* Desktop & Main Layout Grid */}
      <div className="account-layout-grid">
        {/* LEFT: Account Sidebar (Desktop) */}
        <div className="account-sidebar-wrapper">
          <AccountSidebar />
        </div>

        {/* RIGHT: Current Sub-Page Content */}
        <main className="account-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
