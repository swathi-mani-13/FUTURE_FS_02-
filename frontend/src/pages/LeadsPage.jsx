import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { LEAD_SOURCES, LEAD_STATUSES, leadService } from '../services/leadService.js';
import { formatDate } from '../utils/format.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function LeadsPage({ presetStatus = '', pageTitle = 'All Leads' }) {
  useDocumentTitle(pageTitle);
  const { showToast } = useToast();

  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(presetStatus);
  const [sourceFilter, setSourceFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setStatusFilter(presetStatus);
    setPage(1);
  }, [presetStatus]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await leadService.getLeads({
        search,
        status: statusFilter,
        source: sourceFilter,
        sort,
        page,
        limit: 10,
      });
      setLeads(data.leads || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter, sort, page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter(presetStatus);
    setSourceFilter('');
    setSort('newest');
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await leadService.deleteLead(deleteTarget._id);
      showToast(`Deleted lead "${deleteTarget.fullName}".`, 'success');
      setDeleteTarget(null);
      fetchLeads();
    } catch (err) {
      showToast(err.message || 'Failed to delete lead.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(search) || Boolean(sourceFilter) || sort !== 'newest' || (!presetStatus && Boolean(statusFilter));

  return (
    <AdminLayout title={pageTitle}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{pageTitle}</h2>
            <p className="card-subtitle">
              Manage client inquiries, update statuses, and review follow-up schedules
            </p>
          </div>
          <Link to="/leads/new" className="btn btn-primary btn-sm">
            <Plus size={15} />
            Add New Lead
          </Link>
        </div>

        <search className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-box-icon" aria-hidden="true" />
            <input
              type="search"
              className="form-input"
              aria-label="Search leads by name or email"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {!presetStatus && (
            <select
              className="form-select toolbar-select"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          <select
            className="form-select toolbar-select"
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Sources</option>
            {LEAD_SOURCES.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          <select
            className="form-select toolbar-select"
            aria-label="Sort leads"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleClearFilters}
            >
              <X size={14} />
              Clear Filters
            </button>
          )}
        </search>

        {loading ? (
          <LoadingState message="Fetching leads..." />
        ) : error ? (
          <div className="card-body">
            <div className="alert alert-error">{error}</div>
          </div>
        ) : leads.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching leads found"
            description="Try adjusting your search or filter criteria, or add a new lead."
            action={
              hasActiveFilters ? (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearFilters}>
                  Clear Filters
                </button>
              ) : (
                <Link to="/leads/new" className="btn btn-primary btn-sm">
                  Add New Lead
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Leads directory">
              <table className="crm-table crm-table--responsive">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead._id}>
                      <td data-label="Full Name" style={{ fontWeight: 600 }}>
                        <Link to={`/leads/${lead._id}`}>{lead.fullName}</Link>
                      </td>
                      <td data-label="Email" style={{ color: 'var(--text-secondary)' }}>
                        {lead.email}
                      </td>
                      <td data-label="Phone">{lead.phone || '—'}</td>
                      <td data-label="Source">{lead.source}</td>
                      <td data-label="Status">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td data-label="Created">{formatDate(lead.createdAt)}</td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <Link
                            to={`/leads/${lead._id}`}
                            className="btn btn-secondary btn-icon"
                            aria-label={`View ${lead.fullName}`}
                            title="View details"
                          >
                            <Eye size={15} />
                          </Link>
                          <Link
                            to={`/leads/${lead._id}/edit`}
                            className="btn btn-secondary btn-icon"
                            aria-label={`Edit ${lead.fullName}`}
                            title="Edit lead"
                          >
                            <Edit3 size={15} />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger btn-icon"
                            aria-label={`Delete ${lead.fullName}`}
                            title="Delete lead"
                            onClick={() => setDeleteTarget(lead)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Lead Record?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.fullName}" along with all associated notes and follow-ups? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
