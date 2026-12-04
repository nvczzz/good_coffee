const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const TOKEN_KEY = 'auth_token';
export const REFRESH_KEY = 'auth_refresh';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredRefreshToken() {
  return localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY);
}

function persistAccessToken(access, refresh) {
  const storage = localStorage.getItem(REFRESH_KEY) ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, access);
  if (refresh) storage.setItem(REFRESH_KEY, refresh);
}

export function clearAllTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

export function saveTokens({ access, refresh }, rememberMe = true) {
  clearAllTokens();
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, access);
  if (refresh) storage.setItem(REFRESH_KEY, refresh);
}

let inFlightRefresh = null;

// Tự động làm mới access token khi hết hạn (tránh nhiều request cùng gọi refresh)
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

    // Nếu hết hạn 401 thì thử refresh token 1 lần rồi gọi lại request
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

// Gắn query params vào URL cho các request GET (hỗ trợ cả api.get(url, { params }) lẫn api.get(url, params))
function appendQueryParams(endpoint, params) {
  if (!params || typeof params !== 'object') return endpoint;
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });
  const qs = searchParams.toString();
  if (!qs) return endpoint;
  return endpoint.includes('?') ? `${endpoint}&${qs}` : `${endpoint}?${qs}`;
}

export default {
  get: (endpoint, optionsOrParams) => {
    const params =
      optionsOrParams?.params ??
      (optionsOrParams &&
      typeof optionsOrParams === 'object' &&
      !('headers' in optionsOrParams) &&
      !('signal' in optionsOrParams)
        ? optionsOrParams
        : null);
    return apiFetch(appendQueryParams(endpoint, params), { method: 'GET' });
  },
  post: (endpoint, body) => apiFetch(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  patch: (endpoint, body) => apiFetch(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) => apiFetch(endpoint, { method: 'DELETE' }),
};
