import { useProspects, type Prospect } from '../hooks/useProspects';
import { useState } from 'react';
import './ProspectList.css';

interface ProspectListProps {
  onSelectProspect?: (prospect: Prospect) => void;
}

export function ProspectList({ onSelectProspect }: ProspectListProps) {
  const { prospects, loading, error, deleteProspect } = useProspects();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this prospect?')) {
      return;
    }

    setDeletingId(id);
    const success = await deleteProspect(id);
    setDeletingId(null);

    if (success) {
      alert('Prospect deleted successfully');
    } else {
      alert('Failed to delete prospect');
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'interested':
        return '#4CAF50';
      case 'proposal':
        return '#2196F3';
      case 'contacted':
        return '#FF9800';
      case 'closed_won':
        return '#4CAF50';
      default:
        return '#9E9E9E';
    }
  };

  if (loading) {
    return <div className="prospect-list loading">Loading prospects...</div>;
  }

  if (error) {
    return <div className="prospect-list error">Error: {error}</div>;
  }

  if (prospects.length === 0) {
    return <div className="prospect-list empty">No prospects found</div>;
  }

  return (
    <div className="prospect-list">
      <div className="prospect-list-header">
        <h2>Prospects</h2>
        <span className="count">{prospects.length} total</span>
      </div>

      <div className="prospect-table">
        <div className="table-header">
          <div className="col-name">Name</div>
          <div className="col-email">Email</div>
          <div className="col-company">Company</div>
          <div className="col-status">Status</div>
          <div className="col-rank">Rank</div>
          <div className="col-actions">Actions</div>
        </div>

        {prospects.map((prospect) => (
          <div key={prospect.id} className="table-row">
            <div className="col-name">
              <button
                className="prospect-name-link"
                onClick={() => onSelectProspect?.(prospect)}
              >
                {prospect.name}
              </button>
            </div>
            <div className="col-email">{prospect.email}</div>
            <div className="col-company">{prospect.company?.name || 'N/A'}</div>
            <div className="col-status">
              <span
                className="status-badge"
                style={{ backgroundColor: getStatusColor(prospect.status) }}
              >
                {prospect.status || 'new'}
              </span>
            </div>
            <div className="col-rank">
              {prospect.googleRank ? `#${prospect.googleRank}` : '-'}
            </div>
            <div className="col-actions">
              <button
                className="btn-delete"
                onClick={() => handleDelete(prospect.id)}
                disabled={deletingId === prospect.id}
              >
                {deletingId === prospect.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
