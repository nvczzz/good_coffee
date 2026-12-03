import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import authService from '../services/authService.js';

// ─── Token helpers ────────────────────────────────────────────────────────────

const TOKEN_KEY = 'auth_token';
const REFRESH_KEY = 'auth_refresh';

function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

function saveTokens({ access, refresh }, rememberMe = true) {
  clearTokens();
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, access);
  if (refresh) storage.setItem(REFRESH_KEY, refresh);
}

function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

// ─── State ────────────────────────────────────────────────────────────────────

const initialState = {
  user: null,        // { id, name, email, role, status, created_at }
  isLoading: true,   // true while checking stored token on mount
  isAuthenticated: false,
  error: null,
};

const AUTH_ACTIONS = {
  LOADING: 'LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.LOADING:
      return { ...state, isLoading: action.payload, error: null };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...initialState,
        isLoading: false,
      };

    case AUTH_ACTIONS.SET_ERROR:
      return { ...state, isLoading: false, error: action.payload };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  /**
   * On mount: if a stored token exists, try to fetch current user.
   * If the token is expired/invalid, clear it and stay logged out.
   */
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
      return;
    }

    (async () => {
      const result = await authService.getCurrentUser();
      if (result.success) {
        dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: result.data });
      } else {
        clearTokens();
        dispatch({ type: AUTH_ACTIONS.LOGOUT });
      }
    })();
  }, []);

  /**
   * Register a new customer account.
   * Returns { success, error? }
   */
  const register = useCallback(async ({ name, email, password }) => {
    dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
    const result = await authService.register({ name, email, password });
    if (result.success) {
      saveTokens(result.data.tokens);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: result.data.user });
      return { success: true };
    } else {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: result.error });
      return { success: false, error: result.error };
    }
  }, []);

  /**
   * Login with email + password.
   * Returns { success, error? }
   */
  const login = useCallback(async ({ email, password, rememberMe = true }) => {
    dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
    const result = await authService.login({ email, password, remember_me: rememberMe });
    if (result.success) {
      saveTokens(result.data.tokens, rememberMe);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: result.data.user });
      return { success: true };
    } else {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: result.error });
      return { success: false, error: result.error };
    }
  }, []);

  /**
   * Login with Google OAuth token.
   * Returns { success, error? }
   */
  const loginWithGoogle = useCallback(async ({ access_token, credential, rememberMe = true }) => {
    dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
    const result = await authService.loginWithGoogle({ access_token, credential });
    if (result.success) {
      saveTokens(result.data.tokens, rememberMe);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: result.data.user });
      return { success: true };
    } else {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: result.error });
      return { success: false, error: result.error };
    }
  }, []);

  /**
   * Update cached user in context after profile edit or email verification.
   */
  const updateUser = useCallback((updatedUser) => {
    if (updatedUser) {
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: updatedUser });
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getStoredToken()) return null;
    const result = await authService.getCurrentUser();
    if (result.success) {
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: result.data });
      return result.data;
    }
    return null;
  }, []);

  /**
   * Logout the current user.
   */
  const logout = useCallback(async () => {
    await authService.logout().catch(() => {}); // fire-and-forget
    clearTokens();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  }, []);

  const value = {
    ...state,
    register,
    login,
    loginWithGoogle,
    updateUser,
    refreshUser,
    logout,
    clearError,
    isCustomer: state.user?.role === 'CUSTOMER',
    isAdmin: state.user?.role === 'ADMIN',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useAuth() — access authentication state and actions from any component.
 *
 * @returns {{ user, isLoading, isAuthenticated, isCustomer, isAdmin, error, login, register, logout, clearError }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}

export default AuthContext;
