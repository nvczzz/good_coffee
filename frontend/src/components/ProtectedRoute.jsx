import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * ProtectedRoute — wraps routes that require authentication.
 *
 * Props:
 *   children    — the route element to render when authorized
 *   requiredRole — optional: 'CUSTOMER' | 'ADMIN'
 *                  if omitted, any authenticated user is allowed
 *   redirectTo  — where to redirect when auth fails (default: '/login')
 */
// Bảo vệ route yêu cầu đăng nhập và kiểm tra phân quyền (nếu có)
export default function ProtectedRoute({
  children,
  requiredRole,
  redirectTo = '/login',
}) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // While checking stored token — show nothing (or a spinner)
  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading__spinner" />
      </div>
    );
  }

  // Not authenticated at all → redirect to login
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Authenticated but wrong role → redirect to appropriate page
  if (requiredRole && user?.role !== requiredRole) {
    const fallback = user?.role === 'ADMIN' ? '/admin' : '/';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
