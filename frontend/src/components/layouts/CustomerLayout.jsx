import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';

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
