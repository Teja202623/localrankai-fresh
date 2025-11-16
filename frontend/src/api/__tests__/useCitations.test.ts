import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useCitations } from '../useCitations';
import * as client from '../client';

vi.mock('../client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

describe('useCitations Hook', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    vi.clearAllMocks();
  });

  const createWrapper = () => {
    return ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };

  it('should fetch citations audit data', async () => {
    const mockData = {
      tenantId: 'demo-tenant',
      summary: {
        total: 15,
        present: 12,
        mismatched: 2,
        missing: 1,
        avgConsistency: 88,
      },
      citations: [],
    };

    vi.spyOn(client.apiClient, 'get').mockResolvedValue({ data: mockData });

    const { result } = renderHook(() => useCitations('demo-tenant'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.data?.summary.avgConsistency).toBe(88);
  });

  it('should use default tenant ID', async () => {
    const mockData = { tenantId: 'default-tenant', summary: {} };
    const mockGetFn = vi.spyOn(client.apiClient, 'get').mockResolvedValue({ data: mockData });

    renderHook(() => useCitations(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGetFn).toHaveBeenCalled();
    });
  });

  it('should handle missing citation data', async () => {
    const mockData = {
      tenantId: 'demo-tenant',
      summary: {
        total: 0,
        present: 0,
        mismatched: 0,
        missing: 0,
        avgConsistency: 0,
      },
      citations: [],
    };

    vi.spyOn(client.apiClient, 'get').mockResolvedValue({ data: mockData });

    const { result } = renderHook(() => useCitations('demo-tenant'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.summary.total).toBe(0);
  });
});
