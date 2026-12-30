import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { LeadForm } from '../components/LeadForm.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { leadService } from '../services/leadService.js';
import { toDateInputValue } from '../utils/format.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function EditLeadPage() {
  useDocumentTitle('Edit Lead');
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    leadService
      .getLeadById(id)
      .then((res) => {
        if (active) setLead(res.lead);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Lead not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSaving(true);
    try {
      await leadService.updateLead(id, payload);
      showToast('Lead updated successfully.', 'success');
      navigate(`/leads/${id}`);
    } catch (err) {
      showToast(err.message || 'Failed to update lead.', 'error');
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Edit Lead">
      <div className="card" style={{ maxWidth: '820px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Edit Lead Profile</h2>
            <p className="card-subtitle">Update contact details, source, or status</p>
          </div>
        </div>
        <div className="card-body">
          {loading ? (
            <LoadingState message="Loading lead record..." />
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : (
            <LeadForm
              isEdit
              initialValues={{
                ...lead,
                followUpDate: toDateInputValue(lead.followUpDate),
              }}
              onSubmit={handleUpdate}
              onCancel={() => navigate(`/leads/${id}`)}
              submitLabel="Save Changes"
              loading={saving}
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
