import { apiRequest } from './api.js';

export const dashboardService = {
  getStats() {
    return apiRequest('/dashboard/stats');
  },
  getRecentLeads() {
    return apiRequest('/dashboard/recent-leads');
  },
};
