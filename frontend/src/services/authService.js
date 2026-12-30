import { apiRequest } from './api.js';

export const authService = {
  login(credentials) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  logout() {
    return apiRequest('/auth/logout', { method: 'POST' });
  },
  getMe() {
    return apiRequest('/auth/me');
  },
  updateProfile(payload) {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  updatePassword(payload) {
    return apiRequest('/auth/password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
