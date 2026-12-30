import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  Edit3,
  MessageSquarePlus,
  Trash2,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { LEAD_STATUSES, leadService } from '../services/leadService.js';
import { followUpService } from '../services/followUpService.js';
import { formatDate, formatDateTime, isOverdue } from '../utils/format.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function LeadDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [lead, setLead] = useState(null);
  const [notes, setNotes] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [savingFollowUp, setSavingFollowUp] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useDocumentTitle(lead ? lead.fullName : 'Lead Details');

  const loadLead = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await leadService.getLeadById(id);
      setLead(data.lead);
      setNotes(data.notes || []);
      setFollowUps(data.followUps || []);
    } catch (err) {
      setError(err.message || 'Could not load lead details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadLead();
  }, [loadLead]);

  const handleStatusChange = async (e) => {
    const nextStatus = e.target.value;
    try {
      const res = await leadService.updateLead(id, { status: nextStatus });
      setLead(res.lead);
      showToast(`Lead status updated to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSavingNote(true);
    try {
      const res = await leadService.addNote(id, noteText.trim());
      setNotes((prev) => [res.note, ...prev]);
      setNoteText('');
      showToast('Note added to timeline.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to add note.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpDate) return;
    setSavingFollowUp(true);
    try {
      const res = await followUpService.createFollowUp({
        leadId: id,
        followUpDate,
        notes: followUpNotes.trim(),
      });
      setFollowUps((prev) => [...prev, res.followUp]);
      setFollowUpDate('');
      setFollowUpNotes('');
      showToast('Follow-up scheduled.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to schedule follow-up.', 'error');
    } finally {
      setSavingFollowUp(false);
    }
  };

  const handleToggleFollowUp = async (item) => {
    const nextStatus = item.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      const res = await followUpService.updateFollowUp(item._id, { status: nextStatus });
      setFollowUps((prev) =>
        prev.map((f) => (f._id === item._id ? res.followUp : f))
      );
      showToast(`Follow-up marked as ${nextStatus.toLowerCase()}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update follow-up.', 'error');
    }
  };

  const handleDeleteLead = async () => {
    setDeleting(true);
    try {
      await leadService.deleteLead(id);
      showToast('Lead deleted permanently.', 'success');
      navigate('/leads');
    } catch (err) {
      showToast(err.message || 'Failed to delete lead.', 'error');
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Lead Details">
      <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Link to="/leads" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          Back to Leads
        </Link>
        {lead && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to={`/leads/${id}/edit`} className="btn btn-secondary btn-sm">
              <Edit3 size={15} />
              Edit Lead
            </Link>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingState message="Loading lead profile..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <div className="details-grid">
          {/* Left Column: Client Profile & Notes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">{lead.fullName}</h2>
                  <p className="card-subtitle">Created on {formatDateTime(lead.createdAt)}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <StatusBadge status={lead.status} />
                  <select
                    aria-label="Update lead status"
                    className="form-select"
                    style={{ width: 'auto', minHeight: '36px', padding: '0.35rem 0.65rem' }}
                    value={lead.status}
                    onChange={handleStatusChange}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="card-body">
                <div className="meta-list" style={{ marginBottom: '1.5rem' }}>
                  <div>
                    <div className="meta-item-label">Email Address</div>
                    <div className="meta-item-value">{lead.email}</div>
                  </div>
                  <div>
                    <div className="meta-item-label">Phone Number</div>
                    <div className="meta-item-value">{lead.phone || 'Not provided'}</div>
                  </div>
                  <div>
                    <div className="meta-item-label">Lead Source</div>
                    <div className="meta-item-value">{lead.source}</div>
                  </div>
                  <div>
                    <div className="meta-item-label">Last Updated</div>
                    <div className="meta-item-value">{formatDateTime(lead.updatedAt)}</div>
                  </div>
                </div>

                <div>
                  <div className="meta-item-label">Inquiry Message</div>
                  <div
                    style={{
                      padding: '1rem',
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.9rem',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {lead.message || 'No initial message recorded.'}
                  </div>
                </div>
              </div>
            </section>

            {/* Notes Section */}
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Notes & Activity</h2>
                  <p className="card-subtitle">Preserved internal communication history</p>
                </div>
              </div>
              <div className="card-body">
                <form onSubmit={handleAddNote} style={{ marginBottom: '1.5rem' }}>
                  <div className="form-field" style={{ marginBottom: '0.75rem' }}>
                    <label className="form-label" htmlFor="new-note">
                      Add Internal Note
                    </label>
                    <textarea
                      id="new-note"
                      className="form-textarea"
                      style={{ minHeight: '84px' }}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Record call summary, proposal sent, or client feedback..."
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={savingNote || !noteText.trim()}
                  >
                    <MessageSquarePlus size={15} />
                    {savingNote ? 'Saving Note...' : 'Add Note'}
                  </button>
                </form>

                {notes.length === 0 ? (
                  <p className="form-hint">No notes recorded for this lead yet.</p>
                ) : (
                  <div className="timeline-list">
                    {notes.map((note) => (
                      <div key={note._id} className="timeline-item">
                        <div className="timeline-date">
                          {formatDateTime(note.createdAt)}
                          {note.createdBy?.name ? ` · ${note.createdBy.name}` : ''}
                        </div>
                        <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{note.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Follow-up Schedule */}
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Follow-up Schedule</h2>
                <p className="card-subtitle">Track upcoming and overdue touchpoints</p>
              </div>
            </div>
            <div className="card-body">
              <form onSubmit={handleAddFollowUp} style={{ marginBottom: '1.5rem' }}>
                <div className="form-field" style={{ marginBottom: '0.85rem' }}>
                  <label className="form-label" htmlFor="followup-date">
                    Follow-up Date <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="followup-date"
                    type="date"
                    className="form-input"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field" style={{ marginBottom: '0.85rem' }}>
                  <label className="form-label" htmlFor="followup-notes">
                    Action / Reminder Note
                  </label>
                  <input
                    id="followup-notes"
                    type="text"
                    className="form-input"
                    value={followUpNotes}
                    onChange={(e) => setFollowUpNotes(e.target.value)}
                    placeholder="e.g. Follow up on proposal pricing"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-accent btn-sm"
                  disabled={savingFollowUp || !followUpDate}
                >
                  <CalendarPlus size={15} />
                  {savingFollowUp ? 'Scheduling...' : 'Schedule Follow-up'}
                </button>
              </form>

              {followUps.length === 0 ? (
                <p className="form-hint">No follow-ups scheduled yet.</p>
              ) : (
                <div className="timeline-list">
                  {followUps.map((item) => {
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
                            marginBottom: '0.35rem',
                          }}
                        >
                          <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                            {formatDate(item.followUpDate)}
                          </span>
                          <StatusBadge status={overdue ? 'OVERDUE' : item.status} />
                        </div>
                        {item.notes && (
                          <p style={{ fontSize: '0.875rem', marginBottom: '0.65rem' }}>
                            {item.notes}
                          </p>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggleFollowUp(item)}
                        >
                          <Check size={14} />
                          {item.status === 'COMPLETED' ? 'Reopen' : 'Mark Completed'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Lead Record?"
        message={`Permanently delete "${lead?.fullName}" and all associated notes and follow-ups?`}
        loading={deleting}
        onConfirm={handleDeleteLead}
        onCancel={() => setConfirmDelete(false)}
      />
    </AdminLayout>
  );
}
