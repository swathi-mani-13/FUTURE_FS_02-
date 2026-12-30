import { apiRequest } from './api.js';

export const contactService = {
  submit(payload) {
    return apiRequest('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
