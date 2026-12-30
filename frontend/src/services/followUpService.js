import { apiRequest } from './api.js';

export const followUpService = {
  getFollowUps(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiRequest(`/followups${qs ? `?${qs}` : ''}`);
  },
  createFollowUp(payload) {
    return apiRequest('/followups', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateFollowUp(id, payload) {
    return apiRequest(`/followups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
