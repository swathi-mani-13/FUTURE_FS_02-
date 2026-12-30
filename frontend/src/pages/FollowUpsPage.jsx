import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CalendarPlus, Check, RotateCcw } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { followUpService } from '../services/followUpService.js';
import { leadService } from '../services/leadService.js';
import { formatDate, isOverdue } from '../utils/format.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function FollowUpsPage() {
  useDocumentTitle('Follow-ups');
  const { showToast } = useToast();

  const [followUps, setFollowUps] = useState([]);
  const [leads, setLeads] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [leadId, setLeadId] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const [fuRes, leadsRes] = await Promise.all([
        followUpService.getFollowUps({ status: statusFilter }),
        leadService.getLeads({ limit: 100 }),
      ]);
      setFollowUps(fuRes.followUps || []);
      setLeads(leadsRes.leads || []);
    } catch (err) {
      showToast(err.message || 'Failed to load follow-ups.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    fetchFollowUps();
  }, [fetchFollowUps]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!leadId || !followUpDate) return;
    setCreating(true);
    try {
      await followUpService.createFollowUp({
        leadId,
        followUpDate,
        notes: notes.trim(),
      });
      showToast('Follow-up scheduled.', 'success');
      setLeadId('');
      setFollowUpDate('');
      setNotes('');
      fetchFollowUps();
    } catch (err) {
      showToast(err.message || 'Failed to schedule follow-up.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await followUpService.updateFollowUp(item._id, { status: nextStatus });
      showToast(`Follow-up marked as ${nextStatus.toLowerCase()}.`, 'success');
      fetchFollowUps();
    } catch (err) {
      showToast(err.message || 'Failed to update follow-up.', 'error');
    }
  };

  return (
    <AdminLayout title="Follow-ups">
      <div className="details-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Follow-up Queue</h2>
              <p className="card-subtitle">Overdue items are highlighted automatically</p>
            </div>
            <select
              aria-label="Filter follow-ups by status"
              className="form-select toolbar-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Follow-ups</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          {loading ? (
            <LoadingState message="Loading follow-ups..." />
          ) : followUps.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No follow-ups scheduled"
              description="Use the form on the right to schedule a client follow-up."
            />
          ) : (
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Follow-up schedule">
              <table className="crm-table crm-table--responsive">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Due Date</th>
                    <th>Notes</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {followUps.map((item) => {
                    const overdue = isOverdue(item.followUpDate, item.status);
                    return (
                      <tr
                        key={item._id}
                        style={overdue ? { backgroundColor: 'var(--error-bg)' } : undefined}
                      >
                        <td data-label="Client" style={{ fontWeight: 600 }}>
                          {item.lead ? (
                            <Link to={`/leads/${item.lead._id}`}>{item.lead.fullName}</Link>
                          ) : (
                            'Unknown Lead'
                          )}
                        </td>
                        <td data-label="Due Date">{formatDate(item.followUpDate)}</td>
                        <td data-label="Notes" style={{ color: 'var(--text-secondary)' }}>
                          {item.notes || '—'}
                        </td>
                        <td data-label="Status">
                          <StatusBadge status={overdue ? 'OVERDUE' : item.status} />
                        </td>
                        <td data-label="Action">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleToggleStatus(item)}
                          >
                            {item.status === 'COMPLETED' ? (
                              <>
                                <RotateCcw size={14} /> Reopen
                              </>
                            ) : (
                              <>
                                <Check size={14} /> Complete
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Schedule Follow-up</h2>
              <p className="card-subtitle">Assign a reminder to any active lead</p>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleCreate}>
              <div className="form-field" style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="fu-lead">
                  Select Lead <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <select
                  id="fu-lead"
                  className="form-select"
                  value={leadId}
                  onChange={(e) => setLeadId(e.target.value)}
                  required
                >
                  <option value="">Choose a client lead...</option>
                  {leads.map((lead) => (
                    <option key={lead._id} value={lead._id}>
                      {lead.fullName} ({lead.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field" style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="fu-date">
                  Follow-up Date <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="fu-date"
                  type="date"
                  className="form-input"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" htmlFor="fu-notes">
                  Notes
                </label>
                <textarea
                  id="fu-notes"
                  className="form-textarea"
                  style={{ minHeight: '90px' }}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call agenda, proposal check-in, or next steps..."
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={creating || !leadId || !followUpDate}
              >
                <CalendarPlus size={16} />
                {creating ? 'Scheduling...' : 'Schedule Follow-up'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
