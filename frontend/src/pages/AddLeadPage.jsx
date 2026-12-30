import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { LeadForm } from '../components/LeadForm.jsx';
import { leadService } from '../services/leadService.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function AddLeadPage() {
  useDocumentTitle('Add New Lead');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleCreate = async (payload) => {
    setLoading(true);
    try {
      const res = await leadService.createLead(payload);
      showToast('New lead created successfully.', 'success');
      navigate(`/leads/${res.lead._id}`);
    } catch (err) {
      showToast(err.message || 'Failed to create lead.', 'error');
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Add New Lead">
      <div className="card" style={{ maxWidth: '820px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Create Client Lead</h2>
            <p className="card-subtitle">
              Add a new prospect manually to the CRM pipeline
            </p>
          </div>
        </div>
        <div className="card-body">
          <LeadForm
            onSubmit={handleCreate}
            onCancel={() => navigate('/leads')}
            submitLabel="Create Lead"
            loading={loading}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
