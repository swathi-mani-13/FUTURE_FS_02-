import { apiRequest } from './api.js';

export const LEAD_SOURCES = [
  'Website Contact Form',
  'LinkedIn',
  'Referral',
  'Social Media',
  'Other',
];

export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'CONVERTED'];

export const leadService = {
  getLeads(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiRequest(`/leads${qs ? `?${qs}` : ''}`);
  },
  getLeadById(id) {
    return apiRequest(`/leads/${id}`);
  },
  createLead(payload) {
    return apiRequest('/leads', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateLead(id, payload) {
    return apiRequest(`/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteLead(id) {
    return apiRequest(`/leads/${id}`, {
      method: 'DELETE',
    });
  },
  addNote(id, content) {
    return apiRequest(`/leads/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },
};
