import { Bell, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getInitials } from '../utils/format.js';

export function Topbar({ title, overdueCount = 0, onMenuClick }) {
  const { admin } = useAuth();
  const formattedToday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="crm-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      <div className="topbar-right">
        <span className="topbar-date">{formattedToday}</span>

        <Link
          to="/follow-ups"
          className="topbar-icon-btn"
          aria-label={
            overdueCount > 0
              ? `${overdueCount} overdue follow-ups`
              : 'Follow-up notifications'
          }
          title={
            overdueCount > 0
              ? `${overdueCount} overdue follow-up(s)`
              : 'View follow-ups'
          }
        >
          <Bell size={18} strokeWidth={1.75} />
          {overdueCount > 0 && <span className="notification-dot" />}
        </Link>

        <Link to="/settings" className="admin-chip">
          <span className="admin-avatar">{getInitials(admin?.name)}</span>
          <span className="admin-meta">
            <span className="admin-name">{admin?.name || 'Administrator'}</span>
            <span className="admin-role">Admin</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
