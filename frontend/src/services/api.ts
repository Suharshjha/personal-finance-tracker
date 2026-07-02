const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

interface RequestOptions extends RequestInit {
  multipart?: boolean;
}

// Helper to get tokens
const getAccessToken = () => localStorage.getItem('accessToken');
const getRefreshToken = () => localStorage.getItem('refreshToken');

// Refresh Token Lock to prevent concurrent refresh calls
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

// Custom Fetch Client with Automatic Refresh Token interceptor
export async function apiRequest(endpoint: string, options: RequestOptions = {}): Promise<any> {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers || {});

  const token = getAccessToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Set Content-Type to JSON by default unless it is a multipart file upload request
  if (!options.multipart && !headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    let response = await fetch(url, config);

    // If 401, try to refresh token
    if (response.status === 401 && getRefreshToken() && !endpoint.includes('/api/auth/login') && !endpoint.includes('/api/auth/refresh')) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshRes = await fetch(`${BASE_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: getRefreshToken() }),
          });

          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            const newAccessToken = refreshData.data.accessToken;
            localStorage.setItem('accessToken', newAccessToken);
            isRefreshing = false;
            onRefreshed(newAccessToken);
          } else {
            // Refresh token expired or invalid
            isRefreshing = false;
            handleLogout();
            throw new Error('Session expired. Please login again.');
          }
        } catch (err) {
          isRefreshing = false;
          handleLogout();
          throw err;
        }
      }

      // Queue original requests until token refresh resolves
      const retryOriginalRequest = new Promise((resolve) => {
        subscribeTokenRefresh((newToken) => {
          headers.set('Authorization', `Bearer ${newToken}`);
          resolve(fetch(url, config));
        });
      });

      response = (await retryOriginalRequest) as Response;
    }

    // Check if the response is file export (PDF or CSV)
    const contentDisposition = response.headers.get('Content-Disposition');
    if (contentDisposition && (contentDisposition.includes('attachment') || response.headers.get('Content-Type')?.includes('pdf') || response.headers.get('Content-Type')?.includes('csv'))) {
      if (!response.ok) {
        throw new Error('Failed to download report file');
      }
      return await response.blob();
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    return data;
  } catch (error: any) {
    console.error('API Error:', error.message);
    throw error;
  }
}

const handleLogout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
  localStorage.removeItem('userRole');
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

// API Endpoint wrappers
export const api = {
  auth: {
    register: (body: any) => apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: async (body: any) => {
      const data = await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(body) });
      if (data.success) {
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        localStorage.setItem('userEmail', data.data.email);
        localStorage.setItem('userRole', data.data.role);
      }
      return data;
    },
    logout: () => {
      handleLogout();
    },
    requestPasswordReset: (body: any) => apiRequest('/api/auth/password-reset/request', { method: 'POST', body: JSON.stringify(body) }),
    confirmPasswordReset: (body: any) => apiRequest('/api/auth/password-reset/confirm', { method: 'POST', body: JSON.stringify(body) }),
  },
  
  user: {
    getProfile: () => apiRequest('/api/users/profile', { method: 'GET' }),
    updateName: (name: string) => apiRequest('/api/users/profile/name', { method: 'PUT', body: JSON.stringify({ name }) }),
    changePassword: (body: any) => apiRequest('/api/users/profile/password', { method: 'PUT', body: JSON.stringify(body) }),
    deleteAccount: () => apiRequest('/api/users/profile', { method: 'DELETE' }),
  },

  categories: {
    list: () => apiRequest('/api/categories', { method: 'GET' }),
    create: (body: any) => apiRequest('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: any) => apiRequest(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: number) => apiRequest(`/api/categories/${id}`, { method: 'DELETE' }),
  },

  transactions: {
    list: (params: string) => apiRequest(`/api/transactions?${params}`, { method: 'GET' }),
    get: (id: number) => apiRequest(`/api/transactions/${id}`, { method: 'GET' }),
    create: (formData: FormData) => apiRequest('/api/transactions', { method: 'POST', body: formData, multipart: true }),
    update: (id: number, formData: FormData) => apiRequest(`/api/transactions/${id}`, { method: 'PUT', body: formData, multipart: true }),
    delete: (id: number) => apiRequest(`/api/transactions/${id}`, { method: 'DELETE' }),
  },

  budgets: {
    list: () => apiRequest('/api/budgets', { method: 'GET' }),
    create: (body: any) => apiRequest('/api/budgets', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: any) => apiRequest(`/api/budgets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: number) => apiRequest(`/api/budgets/${id}`, { method: 'DELETE' }),
    status: (id: number) => apiRequest(`/api/budgets/${id}/status`, { method: 'GET' }),
  },

  dashboard: {
    get: () => apiRequest('/api/dashboard', { method: 'GET' }),
  },

  reports: {
    get: (params: string) => apiRequest(`/api/reports?${params}`, { method: 'GET' }),
    exportCsv: (params: string) => apiRequest(`/api/reports/export/csv?${params}`, { method: 'GET' }),
    exportPdf: (params: string) => apiRequest(`/api/reports/export/pdf?${params}`, { method: 'GET' }),
  },

  admin: {
    users: () => apiRequest('/api/admin/users', { method: 'GET' }),
    transactions: () => apiRequest('/api/admin/transactions', { method: 'GET' }),
    analytics: () => apiRequest('/api/admin/analytics', { method: 'GET' }),
  }
};
