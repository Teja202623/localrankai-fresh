import { useState, useEffect } from 'react';
import { useProspects, type Prospect } from '../hooks/useProspects';
import './ProspectDetail.css';

interface ProspectDetailProps {
  prospectId: string;
  onClose?: () => void;
  onUpdate?: (prospect: Prospect) => void;
}

export function ProspectDetail({ prospectId, onClose, onUpdate }: ProspectDetailProps) {
  const { getProspectById, updateProspect } = useProspects();
  const [prospect, setProspect] = useState<Prospect | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<Prospect>>({});

  useEffect(() => {
    const fetchProspect = async () => {
      const data = await getProspectById(prospectId);
      setProspect(data);
      if (data) {
        setFormData(data);
      }
      setLoading(false);
    };

    fetchProspect();
  }, [prospectId, getProspectById]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSave = async () => {
    if (!prospect) return;

    setSaving(true);
    const updated = await updateProspect(prospect.id, formData);
    setSaving(false);

    if (updated) {
      setProspect(updated);
      setEditing(false);
      onUpdate?.(updated);
      alert('Prospect updated successfully');
    } else {
      alert('Failed to update prospect');
    }
  };

  if (loading) {
    return <div className="prospect-detail loading">Loading...</div>;
  }

  if (!prospect) {
    return <div className="prospect-detail error">Prospect not found</div>;
  }

  return (
    <div className="prospect-detail">
      <div className="detail-header">
        <h2>{prospect.name}</h2>
        <button className="btn-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="detail-content">
        <div className="detail-section">
          <h3>Basic Information</h3>
          <div className="detail-grid">
            <div className="detail-field">
              <label>Name</label>
              {editing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{prospect.name}</p>
              )}
            </div>
            <div className="detail-field">
              <label>Email</label>
              {editing ? (
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{prospect.email}</p>
              )}
            </div>
            <div className="detail-field">
              <label>Phone</label>
              {editing ? (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{prospect.phone || '-'}</p>
              )}
            </div>
            <div className="detail-field">
              <label>Trade/Industry</label>
              {editing ? (
                <input
                  type="text"
                  name="trade"
                  value={formData.trade || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p>{prospect.trade || '-'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Status</h3>
          <div className="detail-grid">
            <div className="detail-field">
              <label>Status</label>
              {editing ? (
                <select name="status" value={formData.status || ''} onChange={handleInputChange}>
                  <option value="">Select status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="interested">Interested</option>
                  <option value="proposal">Proposal</option>
                  <option value="closed_won">Closed Won</option>
                  <option value="closed_lost">Closed Lost</option>
                </select>
              ) : (
                <p>{prospect.status || 'new'}</p>
              )}
            </div>
            <div className="detail-field">
              <label>Sales Status</label>
              {editing ? (
                <select name="salesStatus" value={formData.salesStatus || ''} onChange={handleInputChange}>
                  <option value="">Select sales status</option>
                  <option value="new">New</option>
                  <option value="interested">Interested</option>
                  <option value="proposal">Proposal</option>
                  <option value="won">Won</option>
                </select>
              ) : (
                <p>{prospect.salesStatus || 'new'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>SEO Metrics</h3>
          <div className="detail-grid">
            <div className="detail-field">
              <label>Google Rank</label>
              <p>{prospect.googleRank ? `#${prospect.googleRank}` : '-'}</p>
            </div>
            <div className="detail-field">
              <label>Review Count</label>
              <p>{prospect.reviewCount || '-'}</p>
            </div>
            <div className="detail-field">
              <label>Rating</label>
              <p>{prospect.rating ? `${prospect.rating.toFixed(1)}/5` : '-'}</p>
            </div>
            <div className="detail-field">
              <label>Grid Health</label>
              <p>{prospect.gridHealth ? `${prospect.gridHealth}%` : '-'}</p>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Campaign Metrics</h3>
          <div className="detail-grid">
            <div className="detail-field">
              <label>Emails Sent</label>
              <p>{prospect.emailsSentCount}</p>
            </div>
            <div className="detail-field">
              <label>Emails Opened</label>
              <p>{prospect.emailsOpenedCount}</p>
            </div>
            <div className="detail-field">
              <label>Calls Scheduled</label>
              <p>{prospect.callsScheduledCount}</p>
            </div>
            <div className="detail-field">
              <label>Calls Completed</label>
              <p>{prospect.callsCompletedCount}</p>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Metadata</h3>
          <div className="detail-grid">
            <div className="detail-field">
              <label>Created</label>
              <p>{new Date(prospect.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="detail-field">
              <label>Updated</label>
              <p>{new Date(prospect.updatedAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="detail-footer">
        {editing ? (
          <>
            <button className="btn-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button className="btn-cancel" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </>
        ) : (
          <button className="btn-edit" onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
      </div>
    </div>
  );
}
