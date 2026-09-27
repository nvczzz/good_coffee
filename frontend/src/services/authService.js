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
export async function login({ email, password }) {
  return api.post('/auth/login', { email, password });
}

/**
 * Get the currently authenticated user
 * GET /api/auth/me
 */
export async function getCurrentUser() {
  return api.get('/auth/me');
}

/**
 * Logout the current user
 * POST /api/auth/logout
 */
export async function logout() {
  return api.post('/auth/logout', {});
}

export default { register, login, getCurrentUser, logout };
