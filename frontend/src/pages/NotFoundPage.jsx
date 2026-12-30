import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="auth-page">
      <div className="auth-card fade-in" style={{ textAlign: 'center' }}>
        <p className="editorial-eyebrow">404 · Not Found</p>
        <h1 className="editorial-heading">Page Not Found</h1>
        <p className="editorial-lead">
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            <ArrowLeft size={15} />
            Go to Dashboard
          </Link>
          <Link to="/contact" className="btn btn-secondary btn-sm">
            Public Contact Form
          </Link>
        </div>
      </div>
    </div>
  );
}
