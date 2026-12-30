import { useState } from 'react';
import { LEAD_SOURCES, LEAD_STATUSES } from '../services/leadService.js';

export function LeadForm({
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = 'Save Lead',
  loading = false,
  isEdit = false,
}) {
  const [form, setForm] = useState({
    fullName: initialValues.fullName || '',
    email: initialValues.email || '',
    phone: initialValues.phone || '',
    source: initialValues.source || 'Website Contact Form',
    status: initialValues.status || 'NEW',
    message: initialValues.message || '',
    notes: '',
    followUpDate: initialValues.followUpDate || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      source: form.source,
      status: form.status,
      message: form.message.trim(),
      followUpDate: form.followUpDate || null,
    };

    if (!isEdit && form.notes.trim()) {
      payload.notes = form.notes.trim();
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <label className="form-label" htmlFor="lead-fullName">
            Full Name <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="lead-fullName"
            name="fullName"
            type="text"
            className="form-input"
            value={form.fullName}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.fullName)}
            placeholder="e.g. Aarav Mehta"
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="lead-email">
            Email Address <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="lead-email"
            name="email"
            type="email"
            className="form-input"
            value={form.email}
            onChange={handleChange}
            required
            autoCapitalize="none"
            spellCheck="false"
            aria-invalid={Boolean(errors.email)}
            placeholder="client@company.com"
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="lead-phone">
            Phone Number
          </label>
          <input
            id="lead-phone"
            name="phone"
            type="tel"
            className="form-input"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="lead-source">
            Lead Source
          </label>
          <select
            id="lead-source"
            name="source"
            className="form-select"
            value={form.source}
            onChange={handleChange}
          >
            {LEAD_SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="lead-status">
            Lead Status
          </label>
          <select
            id="lead-status"
            name="status"
            className="form-select"
            value={form.status}
            onChange={handleChange}
          >
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="lead-followUpDate">
            Follow-up Date
          </label>
          <input
            id="lead-followUpDate"
            name="followUpDate"
            type="date"
            className="form-input"
            value={form.followUpDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-field form-field--full">
          <label className="form-label" htmlFor="lead-message">
            Client Message / Inquiry
          </label>
          <textarea
            id="lead-message"
            name="message"
            className="form-textarea"
            value={form.message}
            onChange={handleChange}
            placeholder="Project scope, inquiry details, or client requirements..."
          />
        </div>

        {!isEdit && (
          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="lead-notes">
              Initial Internal Note
            </label>
            <textarea
              id="lead-notes"
              name="notes"
              className="form-textarea"
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional internal note for the CRM timeline..."
            />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
