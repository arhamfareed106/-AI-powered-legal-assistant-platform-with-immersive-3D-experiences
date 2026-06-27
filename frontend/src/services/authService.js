import api from './api';

export const authService = {
  // Login
  login: async (email, password) => {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);
    
    const response = await api.post('/api/v1/auth/login', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  // Register
  register: async (email, password, fullName, role) => {
    const response = await api.post('/api/v1/auth/register', {
      email,
      password,
      full_name: fullName,
      role,
    });
    return response.data;
  },

  // Logout
  logout: async (token) => {
    const response = await api.post('/api/v1/auth/logout', null, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Refresh token
  refreshToken: async (refreshToken) => {
    const response = await api.post('/api/v1/auth/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  },

  // Verify email
  verifyEmail: async (token) => {
    const response = await api.post('/api/v1/auth/verify-email', { token });
    return response.data;
  },

  // Reset password
  resetPassword: async (email) => {
    const response = await api.post('/api/v1/auth/reset-password', { email });
    return response.data;
  },

  // Update profile
  updateProfile: async (token, profileData) => {
    const response = await api.put('/api/v1/users/profile', profileData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get current user
  getCurrentUser: async (token) => {
    const response = await api.get('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // 2FA Setup
  setup2FA: async () => {
    const response = await api.post('/api/v1/auth/2fa/setup');
    return response.data;
  },

  // 2FA Verify
  verify2FA: async (code) => {
    const response = await api.post('/api/v1/auth/2fa/verify', { code });
    return response.data;
  },

  // 2FA Disable
  disable2FA: async () => {
    const response = await api.post('/api/v1/auth/2fa/disable');
    return response.data;
  },
};
