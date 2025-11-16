import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useRankings } from '../useRankings';
import * as client from '../client';

// Mock the API client
vi.mock('../client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

describe('useRankings Hook', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  afterEach(() => {
    queryClient.clear();
  });

  const createWrapper = () => {
    return ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };

  it('should return default params when none provided', () => {
    const { result } = renderHook(() => useRankings(), {
      wrapper: createWrapper(),
    });

    expect(result.current.data).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });

  it('should fetch rankings when keyword is provided', async () => {
    const mockData = [
      {
        keyword: 'plumber werribee',
        rank: 12,
        url: 'https://example.com',
        search_location: 'Melbourne',
        device: 'desktop',
        date: '2025-11-16',
      },
    ];

    const mockGetFn = vi.spyOn(client.apiClient, 'get').mockResolvedValue({
      data: mockData,
    });

    const { result } = renderHook(
      () => useRankings({ keyword: 'plumber werribee', location_code: 2840, device: 'desktop' }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockGetFn).toHaveBeenCalledWith('/api/v1/rankings', {
      params: {
        keyword: 'plumber werribee',
        location_code: 2840,
        device: 'desktop',
      },
    });

    expect(result.current.data).toEqual(mockData);
  });

  it('should not fetch when keyword is empty', () => {
    const mockGetFn = vi.spyOn(client.apiClient, 'get');

    renderHook(
      () => useRankings({ keyword: '', location_code: 2840, device: 'desktop' }),
      { wrapper: createWrapper() }
    );

    expect(mockGetFn).not.toHaveBeenCalled();
  });

  it('should handle API errors gracefully', async () => {
    const mockError = new Error('API Error');
    vi.spyOn(client.apiClient, 'get').mockRejectedValue(mockError);

    const { result } = renderHook(
      () => useRankings({ keyword: 'test', location_code: 2840, device: 'desktop' }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  it('should update cache when params change', async () => {
    const mockData1 = [{ keyword: 'plumber', rank: 5 }];
    const mockData2 = [{ keyword: 'electrician', rank: 8 }];

    const mockGetFn = vi.spyOn(client.apiClient, 'get')
      .mockResolvedValueOnce({ data: mockData1 })
      .mockResolvedValueOnce({ data: mockData2 });

    const { result, rerender } = renderHook(
      ({ keyword }) => useRankings({ keyword, location_code: 2840, device: 'desktop' }),
      {
        wrapper: createWrapper(),
        initialProps: { keyword: 'plumber' },
      }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockData1);

    rerender({ keyword: 'electrician' });

    await waitFor(() => {
      expect(mockGetFn).toHaveBeenCalledTimes(2);
    });
  });
});
