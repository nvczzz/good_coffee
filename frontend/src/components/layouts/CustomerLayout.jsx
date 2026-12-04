import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';

// Layout chung cho trang khách hàng (gồm Navbar, nội dung chính và Footer)
export default function CustomerLayout({ children }) {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
      <Footer />
    </div>
  );
}
