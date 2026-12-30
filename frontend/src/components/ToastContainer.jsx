import { X } from 'lucide-react';
import { useToast } from '../hooks/useToast.js';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast-item toast-item--${toast.type}`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className="btn-icon"
            style={{ background: 'transparent', border: 'none' }}
            aria-label="Dismiss notification"
            onClick={() => removeToast(toast.id)}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
