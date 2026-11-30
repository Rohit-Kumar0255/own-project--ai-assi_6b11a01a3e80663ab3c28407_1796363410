/**
 * AnnadataAI - Centralized API Client
 * Framework-free Vanilla JavaScript Fetch wrapper with JWT Token management
 */

const API_BASE = ''; // Relative path for direct Express serving

const api = {
  getToken() {
    return localStorage.getItem('annadata_token');
  },

  setToken(token) {
    localStorage.setItem('annadata_token', token);
  },

  getUser() {
    try {
      const u = localStorage.getItem('annadata_user');
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem('annadata_user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('annadata_token');
    localStorage.removeItem('annadata_user');
  },

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const token = this.getToken();

    const headers = options.headers || {};
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      // Handle 401 Unauthorized
      if (response.status === 401) {
        this.clearSession();
        // Redirect to login if not already on public pages
        if (!window.location.pathname.includes('login.html') && 
            !window.location.pathname.includes('register.html') && 
            window.location.pathname !== '/' && 
            !window.location.pathname.endsWith('index.html')) {
          window.location.href = 'login.html';
        }
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (err) {
      console.error(`[API ERROR] ${options.method || 'GET'} ${endpoint}:`, err);
      throw err;
    }
  },

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  },

  upload(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      headers: {} // Let browser set multipart boundary
    });
  },

  putFormData(endpoint, formData) {
    return this.request(endpoint, {
      method: 'PUT',
      body: formData,
      headers: {} // Let browser set multipart boundary
    });
  }
};
