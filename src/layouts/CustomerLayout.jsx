import React from 'react';
import { Navbar } from '../components/common/Navbar';
import { MobileHeader } from '../components/common/MobileHeader';
import { BottomNav } from '../components/common/BottomNav';
import { Footer } from '../components/common/Footer';
import { Outlet } from 'react-router-dom';

export const CustomerLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5F0]">
      {/* Desktop Navbar */}
      <div className="hidden md:block">
        <Navbar />
      </div>

      {/* Mobile Header */}
      <div className="md:hidden">
        <MobileHeader />
      </div>

      {/* Page Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Footer (desktop only) */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Bottom Nav (mobile only) */}
      <BottomNav />
    </div>
  );
};
