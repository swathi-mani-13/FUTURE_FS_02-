import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquareDot,
  PhoneCall,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leads', label: 'All Leads', icon: Users, end: true },
  { to: '/leads/new-status', label: 'New Leads', icon: MessageSquareDot },
  { to: '/leads/contacted', label: 'Contacted Leads', icon: PhoneCall },
  { to: '/leads/converted', label: 'Converted Leads', icon: CheckCircle2 },
  { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'success');
    navigate('/login');
  };

  return (
    <>
      <div
        className={`drawer-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`crm-sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <span className="brand-title">LEADORA</span>
            <span className="brand-subtitle">Client Lead Suite</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Workspace</span>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/contact" className="sidebar-link" onClick={onClose}>
            <ExternalLink size={17} strokeWidth={1.75} aria-hidden="true" />
            <span>Public Contact Form</span>
          </NavLink>
          <button
            type="button"
            className="sidebar-link sidebar-link--danger"
            onClick={handleLogout}
          >
            <LogOut size={17} strokeWidth={1.75} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
