import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MessageSquareDot,
  PhoneCall,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { dashboardService } from '../services/dashboardService.js';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate, formatDateTime, isOverdue } from '../utils/format.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { admin } = useAuth();
  const [stats, setStats] = useState(null);
  const [upcomingFollowUps, setUpcomingFollowUps] = useState([]);
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [statsRes, recentRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRecentLeads(),
        ]);
        if (!active) return;
        setStats(statsRes.stats);
        setUpcomingFollowUps(statsRes.upcomingFollowUps || []);
        setRecentLeads(recentRes.leads || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const total = stats?.totalLeads || 0;
  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <LoadingState message="Loading CRM overview..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          <div className="dashboard-welcome">
            <div>
              <h2 className="dashboard-welcome-title">
                Welcome back, {admin?.name || 'Administrator'}
              </h2>
              <p className="dashboard-welcome-sub">
                A refined overview of your client inquiries, conversion pipeline, and upcoming touchpoints.
              </p>
            </div>
            <Link to="/leads/new" className="btn btn-primary btn-sm">
              <Plus size={15} />
              Add New Lead
            </Link>
          </div>

          <section className="stats-grid" aria-label="Lead statistics">
            <StatCard label="Total Leads" value={stats.totalLeads} icon={Users} />
            <StatCard label="New Leads" value={stats.newLeads} icon={MessageSquareDot} />
            <StatCard label="Contacted" value={stats.contactedLeads} icon={PhoneCall} />
            <StatCard label="Converted" value={stats.convertedLeads} icon={CheckCircle2} />
            <StatCard
              label="Conversion Rate"
              value={`${stats.conversionRate}%`}
              icon={TrendingUp}
            />
          </section>

          <div className="dashboard-grid">
            {/* A. Lead Overview + D. Quick Actions */}
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Lead Overview</h2>
                  <p className="card-subtitle">
                    Pipeline status distribution across {total} recorded leads
                  </p>
                </div>
              </div>
              <div className="card-body">
                <div className="distribution-list" style={{ marginBottom: '2rem' }}>
                  <div className="distribution-row">
                    <div className="distribution-meta">
                      <span>New Inquiries</span>
                      <span>
                        {stats.newLeads} ({pct(stats.newLeads)}%)
                      </span>
                    </div>
                    <div className="distribution-track">
                      <div
                        className="distribution-fill"
                        style={{ width: `${pct(stats.newLeads)}%` }}
                      />
                    </div>
                  </div>

                  <div className="distribution-row">
                    <div className="distribution-meta">
                      <span>Contacted</span>
                      <span>
                        {stats.contactedLeads} ({pct(stats.contactedLeads)}%)
                      </span>
                    </div>
                    <div className="distribution-track">
                      <div
                        className="distribution-fill distribution-fill--accent"
                        style={{ width: `${pct(stats.contactedLeads)}%` }}
                      />
                    </div>
                  </div>

                  <div className="distribution-row">
                    <div className="distribution-meta">
                      <span>Converted</span>
                      <span>
                        {stats.convertedLeads} ({pct(stats.convertedLeads)}%)
                      </span>
                    </div>
                    <div className="distribution-track">
                      <div
                        className="distribution-fill distribution-fill--success"
                        style={{ width: `${pct(stats.convertedLeads)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    paddingTop: '1.25rem',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <p
                    className="meta-item-label"
                    style={{ marginBottom: '0.75rem' }}
                  >
                    Quick Actions
                  </p>
                  <div className="quick-actions-row">
                    <Link to="/leads/new" className="btn btn-primary btn-sm">
                      <Plus size={15} />
                      Add New Lead
                    </Link>
                    <Link to="/leads" className="btn btn-secondary btn-sm">
                      View All Leads
                    </Link>
                    <Link to="/follow-ups" className="btn btn-secondary btn-sm">
                      <CalendarClock size={15} />
                      Manage Follow-ups
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* C. Upcoming Follow-ups */}
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Upcoming Follow-ups</h2>
                  <p className="card-subtitle">Scheduled client touchpoints</p>
                </div>
                <Link to="/follow-ups" className="btn btn-secondary btn-sm">
                  View All
                </Link>
              </div>
              <div className="card-body">
                {upcomingFollowUps.length === 0 ? (
                  <EmptyState
                    icon={CalendarClock}
                    title="No pending follow-ups"
                    description="Schedule follow-ups from any lead detail page."
                  />
                ) : (
                  <div className="timeline-list">
                    {upcomingFollowUps.map((item) => {
                      const overdue = isOverdue(item.followUpDate, item.status);
                      return (
                        <div
                          key={item._id}
                          className={`timeline-item ${overdue ? 'timeline-item--overdue' : ''}`}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.5rem',
                              marginBottom: '0.3rem',
                            }}
                          >
                            <Link
                              to={item.lead ? `/leads/${item.lead._id}` : '/follow-ups'}
                              style={{ fontWeight: 600, fontSize: '0.9rem' }}
                            >
                              {item.lead?.fullName || 'Client'}
                            </Link>
                            <StatusBadge status={overdue ? 'OVERDUE' : item.status} />
                          </div>
                          <div className="timeline-date">
                            Due {formatDate(item.followUpDate)}
                          </div>
                          {item.notes && (
                            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                              {item.notes}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* B. Recent Leads */}
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Leads</h2>
                <p className="card-subtitle">Latest client inquiries recorded in MongoDB</p>
              </div>
              <Link to="/leads" className="btn btn-secondary btn-sm">
                All Leads
                <ArrowRight size={15} />
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No leads yet"
                description="Add a lead manually or submit an inquiry via the Public Contact Form."
                action={
                  <Link to="/leads/new" className="btn btn-primary btn-sm">
                    Add First Lead
                  </Link>
                }
              />
            ) : (
              <div className="table-wrapper" tabIndex={0} role="region" aria-label="Recent leads">
                <table className="crm-table crm-table--responsive">
                  <thead>
                    <tr>
                      <th>Client Name</th>
                      <th>Email</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Date Added</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentLeads.map((lead) => (
                      <tr key={lead._id}>
                        <td data-label="Client Name" style={{ fontWeight: 600 }}>
                          {lead.fullName}
                        </td>
                        <td data-label="Email" style={{ color: 'var(--text-secondary)' }}>
                          {lead.email}
                        </td>
                        <td data-label="Source">{lead.source}</td>
                        <td data-label="Status">
                          <StatusBadge status={lead.status} />
                        </td>
                        <td data-label="Date Added">{formatDate(lead.createdAt)}</td>
                        <td data-label="Action">
                          <Link to={`/leads/${lead._id}`} className="btn btn-secondary btn-sm">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </AdminLayout>
  );
}
