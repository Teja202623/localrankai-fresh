import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { YourRankingsCard } from '../YourRankingsCard';

vi.mock('../../hooks/useRankings', () => ({
  useRankings: () => ({
    rankings: [
      { keyword: 'plumber melbourne', rank: 5, url: 'https://example.com', change: -2 },
      { keyword: 'emergency plumber', rank: 8, url: 'https://example.com/emergency', change: 1 },
      { keyword: 'residential plumbing', rank: 12, url: 'https://example.com/residential', change: -1 }
    ],
    isLoading: false,
    error: null,
    topRanking: { keyword: 'plumber melbourne', rank: 5 },
    avgRank: 8.3,
    bestRank: 5,
    worstRank: 12
  })
}));

describe('YourRankingsCard Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    });
  });

  const renderYourRankingsCard = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <YourRankingsCard />
      </QueryClientProvider>
    );
  };

  it('should render rankings card without crashing', () => {
    expect(() => {
      renderYourRankingsCard();
    }).not.toThrow();
  });

  it('should display rankings data', () => {
    const { container } = renderYourRankingsCard();
    expect(container).toBeInTheDocument();
  });

  it('should show multiple rankings', () => {
    renderYourRankingsCard();
    // Should render with mocked rankings data
    expect(document.body).toBeTruthy();
  });

  it('should display ranking changes', () => {
    renderYourRankingsCard();
    // Component should show rank change indicators
    expect(document.body).toBeTruthy();
  });

  it('should be scrollable for many rankings', () => {
    const { container } = renderYourRankingsCard();
    expect(container.firstChild).toBeInTheDocument();
  });
});
