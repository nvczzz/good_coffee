const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const TOKEN_KEY = 'auth_token';
const REFRESH_KEY = 'auth_refresh';

function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

function getStoredRefreshToken() {
  return localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY);
}

function persistAccessToken(access, refresh) {
  const storage = localStorage.getItem(REFRESH_KEY) ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, access);
  if (refresh) storage.setItem(REFRESH_KEY, refresh);
}

function clearAllTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

let inFlightRefresh = null;

async function tryRefreshAccessToken() {
  if (inFlightRefresh) return inFlightRefresh;

  const refresh = getStoredRefreshToken();
  if (!refresh) return null;

  inFlightRefresh = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ refresh }),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.success && data?.data?.access) {
        persistAccessToken(data.data.access, data.data.refresh);
        return data.data.access;
      }
      clearAllTokens();
      return null;
    } catch {
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

const SKIP_REFRESH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/google'];

/**
 * Base fetch wrapper for backend REST API calls
 */
export async function apiFetch(endpoint, options = {}, _retried = false) {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedEndpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => null);

    if (
      response.status === 401 &&
      !_retried &&
      !SKIP_REFRESH_ENDPOINTS.some((p) => normalizedEndpoint.startsWith(p))
    ) {
      const newAccess = await tryRefreshAccessToken();
      if (newAccess) {
        return apiFetch(endpoint, options, true);
      }
    }

    if (!response.ok) {
      const errorMsg = data?.error?.message || `HTTP Error ${response.status}`;
      return {
        success: false,
        error: {
          code: data?.error?.code || `HTTP_${response.status}`,
          message: errorMsg,
        },
      };
    }

    return data || { success: true, data: null };
  } catch (err) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: err.message || 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại backend.',
      },
    };
  }
}

export default {
  get: (endpoint) => apiFetch(endpoint, { method: 'GET' }),
  post: (endpoint, body) => apiFetch(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  patch: (endpoint, body) => apiFetch(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) => apiFetch(endpoint, { method: 'DELETE' }),
};
