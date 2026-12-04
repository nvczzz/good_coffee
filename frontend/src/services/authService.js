// Service gọi API xác thực, quản lý tài khoản và bảo mật
import api from './api.js';

/**
 * Register a new customer account
 * POST /api/auth/register
 */
export async function register({ name, email, password }) {
  return api.post('/auth/register', { name, email, password });
}

/**
 * Login with email + password
 * POST /api/auth/login
 */
export async function login({ email, password, remember_me = true }) {
  return api.post('/auth/login', { email, password, remember_me });
}

/**
 * Login or register via Google OAuth token
 * POST /api/auth/google
 */
export async function loginWithGoogle({ access_token, credential }) {
  return api.post('/auth/google', { access_token, credential });
}

/**
 * Fetch public Google OAuth configuration
 * GET /api/auth/google/config
 */
export async function getGoogleConfig() {
  return api.get('/auth/google/config');
}

/**
 * Get the currently authenticated user
 * GET /api/auth/me
 */
export async function getCurrentUser() {
  return api.get('/auth/me');
}

/**
 * Update current user profile
 * PATCH /api/auth/me
 */
export async function updateProfile(payload = {}) {
  // Chỉ gửi các trường được truyền vào để tránh ghi đè ngoài ý muốn
  const body = {};
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.phone !== undefined) body.phone = payload.phone;
  if (payload.avatar_url !== undefined) body.avatar_url = payload.avatar_url;
  return api.patch('/auth/me', body);
}

/**
 * Change password for authenticated user
 * POST /api/auth/change-password
 */
export async function changePassword({ current_password, new_password }) {
  return api.post('/auth/change-password', { current_password, new_password });
}

/**
 * Request password reset email
 * POST /api/auth/forgot-password
 */
export async function forgotPassword({ email }) {
  return api.post('/auth/forgot-password', { email });
}

/**
 * Reset password using email link uid + token
 * POST /api/auth/reset-password
 */
export async function resetPassword({ uid, token, new_password }) {
  return api.post('/auth/reset-password', { uid, token, new_password });
}

/**
 * Verify email using uid + token
 * POST /api/auth/verify-email
 */
export async function verifyEmail({ uid, token }) {
  return api.post('/auth/verify-email', { uid, token });
}

/**
 * Resend verification email for authenticated user
 * POST /api/auth/resend-verification
 */
export async function resendVerification() {
  return api.post('/auth/resend-verification', {});
}

/**
 * Fetch recent login history for authenticated user
 * GET /api/auth/login-history
 */
export async function getLoginHistory() {
  return api.get('/auth/login-history');
}

/**
 * Logout the current user
 * POST /api/auth/logout
 */
export async function logout() {
  return api.post('/auth/logout', {});
}

export default {
  register,
  login,
  loginWithGoogle,
  getGoogleConfig,
  getCurrentUser,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  getLoginHistory,
  logout,
};
