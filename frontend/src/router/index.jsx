import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import { CartProvider } from '../context/CartContext.jsx';

import CustomerLayout from '../components/layouts/CustomerLayout';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

// Customer Pages — Public
import HomePage from '../pages/HomePage';
import MenuPage from '../pages/MenuPage.jsx';
import ProductDetailPage from '../pages/ProductDetailPage.jsx';
import CartPage from '../pages/CartPage.jsx';
import HealthPage from '../pages/HealthPage';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx';
import VerifyEmailPage from '../pages/VerifyEmailPage.jsx';

// Customer Order Flow
import CheckoutPage from '../pages/CheckoutPage.jsx';
import OrderConfirmationPage from '../pages/OrderConfirmationPage.jsx';
import OrderDetailPage from '../pages/OrderDetailPage.jsx';

// Account Area — each page is its own route under AccountLayout
import AccountLayout from '../layouts/AccountLayout.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import OrderHistoryPage from '../pages/OrderHistoryPage.jsx';
import SecurityPage from '../pages/SecurityPage.jsx';

// Admin Area
import AdminLayout from '../components/admin/AdminLayout.jsx';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage.jsx';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage.jsx';
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage.jsx';

// Cấu hình toàn bộ route của ứng dụng, bọc trong AuthProvider và CartProvider
export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Protected — ADMIN Section (Uses AdminLayout) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
            </Route>

            {/* Customer Section (Uses CustomerLayout) */}
            <Route
              path="/*"
              element={
                <CustomerLayout>
                  <Routes>
                    {/* ── Public routes ── */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/health" element={<HealthPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />

                    {/* ── Checkout / Order flow ── */}
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/order/:id/success"
                      element={
                        <ProtectedRoute>
                          <OrderConfirmationPage />
                        </ProtectedRoute>
                      }
                    />
                    {/* Standalone order detail (accessible from anywhere) */}
                    <Route
                      path="/orders/:id"
                      element={
                        <ProtectedRoute>
                          <OrderDetailPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* ── Account Area (shared AccountLayout with sidebar) ── */}
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <AccountLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<ProfilePage />} />
                    </Route>

                    <Route
                      path="/orders"
                      element={
                        <ProtectedRoute>
                          <AccountLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<OrderHistoryPage />} />
                    </Route>

                    <Route
                      path="/security"
                      element={
                        <ProtectedRoute>
                          <AccountLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<SecurityPage />} />
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </CustomerLayout>
              }
            />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
