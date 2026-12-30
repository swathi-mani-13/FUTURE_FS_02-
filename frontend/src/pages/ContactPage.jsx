import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { contactService } from '../services/contactService.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function ContactPage() {
  useDocumentTitle('Client Inquiry');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submittedLead, setSubmittedLead] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      next.message = 'Please share a brief message (at least 5 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await contactService.submit({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      });
      setSubmittedLead(res.lead);
      setForm({ fullName: '', email: '', phone: '', message: '' });
    } catch (err) {
      setSubmitError(err.message || 'Unable to send your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="public-page">
      <div className="public-card fade-in">
        <p className="editorial-eyebrow">LEADORA · Client Inquiries</p>
        <h1 className="editorial-heading">Start a Conversation</h1>
        <p className="editorial-lead">
          Share your project goals or inquiry below. Our team reviews every submission directly in our CRM.
        </p>

        {submittedLead ? (
          <div className="alert alert-success" role="status" style={{ flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <CheckCircle2 size={18} />
              <span>Inquiry Received</span>
            </div>
            <p>
              Thank you, {submittedLead.fullName}. Your inquiry has been logged and assigned status{' '}
              <strong>{submittedLead.status}</strong>. We will follow up with you shortly.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSubmittedLead(null)}
            >
              Submit Another Inquiry
            </button>
          </div>
        ) : (
          <>
            {submitError && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: '1.25rem' }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="contact-name">
                    Full Name <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="fullName"
                    type="text"
                    className="form-input"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    required
                    placeholder="Your full name"
                  />
                  {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-email">
                    Email <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className="form-input"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck="false"
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    required
                    placeholder="you@company.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-field form-field--full">
                  <label className="form-label" htmlFor="contact-phone">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    className="form-input"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div className="form-field form-field--full">
                  <label className="form-label" htmlFor="contact-message">
                    Message <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="form-textarea"
                    value={form.message}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.message)}
                    required
                    placeholder="Tell us about your project, timeline, or questions..."
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1.5rem' }}
                disabled={submitting}
              >
                <Send size={16} aria-hidden="true" />
                {submitting ? 'Submitting Inquiry...' : 'Send Inquiry'}
              </button>
            </form>
          </>
        )}

        <div
          style={{
            marginTop: '1.75rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.8125rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>FUTURE_FS_02 · Client Lead Management</span>
          <Link to="/login" style={{ textDecoration: 'underline', color: 'var(--text-primary)' }}>
            Admin Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
