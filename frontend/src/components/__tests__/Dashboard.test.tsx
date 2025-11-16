import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RankingsDashboard } from '../RankingsDashboard';

describe('RankingsDashboard Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  const renderRankingsDashboard = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <RankingsDashboard />
      </QueryClientProvider>
    );
  };

  it('should render rankings dashboard', () => {
    renderRankingsDashboard();
    // Component should render without throwing
    expect(document.body).toBeTruthy();
  });

  it('should render without crashing', () => {
    expect(() => {
      renderRankingsDashboard();
    }).not.toThrow();
  });
});
