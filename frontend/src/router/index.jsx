import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../store/AuthContext.jsx';
import { CartProvider } from '../store/CartContext.jsx';

import CustomerLayout from '../layouts/CustomerLayout';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

// Pages
import HomePage from '../pages/HomePage';
import MenuPage from '../pages/MenuPage.jsx';
import ProductDetailPage from '../pages/ProductDetailPage.jsx';
import CartPage from '../pages/CartPage.jsx';
import HealthPage from '../pages/HealthPage';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <CustomerLayout>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/health" element={<HealthPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected — any authenticated user */}
              {/* Example: orders page will go here */}
              {/* <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} /> */}

              {/* Protected — ADMIN only */}
              {/* <Route path="/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminPage /></ProtectedRoute>} /> */}

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CustomerLayout>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

