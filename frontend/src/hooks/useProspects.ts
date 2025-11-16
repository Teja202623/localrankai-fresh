import { useState, useEffect } from 'react';

export interface Prospect {
  id: string;
  name: string;
  email: string;
  phone?: string;
  trade?: string;
  website?: string;
  companyId: string;
  primarySuburb?: string;
  status?: string;
  salesStatus?: string;
  googleRank?: number;
  reviewCount?: number;
  rating?: number;
  gridHealth?: number;
  emailsSentCount: number;
  emailsOpenedCount: number;
  emailsClickedCount: number;
  emailsRepliedCount: number;
  callsScheduledCount: number;
  callsCompletedCount: number;
  createdAt: string;
  updatedAt: string;
  company?: {
    id: string;
    name: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
  count?: number;
}

const API_BASE_URL = '/api';

export function useProspects() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProspects = async (filters?: {
    companyId?: string;
    status?: string;
    salesStatus?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters?.companyId) params.append('companyId', filters.companyId);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.salesStatus) params.append('salesStatus', filters.salesStatus);

      const queryString = params.toString();
      const url = `${API_BASE_URL}/prospects${queryString ? `?${queryString}` : ''}`;

      const response = await fetch(url);
      const result: ApiResponse<Prospect[]> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to fetch prospects');
      }

      setProspects(result.data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const getProspectById = async (id: string): Promise<Prospect | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/prospects/${id}`);
      const result: ApiResponse<Prospect> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to fetch prospect');
      }

      return result.data || null;
    } catch (err) {
      console.error('Error fetching prospect:', err);
      return null;
    }
  };

  const createProspect = async (data: Partial<Prospect>): Promise<Prospect | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/prospects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result: ApiResponse<Prospect> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to create prospect');
      }

      if (result.data) {
        setProspects([...prospects, result.data]);
      }
      return result.data || null;
    } catch (err) {
      console.error('Error creating prospect:', err);
      return null;
    }
  };

  const updateProspect = async (id: string, data: Partial<Prospect>): Promise<Prospect | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/prospects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result: ApiResponse<Prospect> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to update prospect');
      }

      if (result.data) {
        setProspects(prospects.map(p => p && p.id === id ? result.data : p).filter(Boolean) as Prospect[]);
      }
      return result.data || null;
    } catch (err) {
      console.error('Error updating prospect:', err);
      return null;
    }
  };

  const deleteProspect = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/prospects/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<null> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to delete prospect');
      }

      setProspects(prospects.filter(p => p.id !== id));
      return true;
    } catch (err) {
      console.error('Error deleting prospect:', err);
      return false;
    }
  };

  useEffect(() => {
    fetchProspects();
  }, []);

  return {
    prospects,
    loading,
    error,
    fetchProspects,
    getProspectById,
    createProspect,
    updateProspect,
    deleteProspect,
  };
}
