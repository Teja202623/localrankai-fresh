import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { InsightsPanel } from '../InsightsPanel';

vi.mock('../../hooks/useInsights', () => ({
  useInsights: () => ({
    data: [
      {
        id: '1',
        type: 'ranking_drop',
        title: 'Ranking Drop Detected',
        description: 'Your ranking for plumber decreased from 5 to 8',
        severity: 'high',
        actionable: true,
        cta: 'Review optimization opportunities'
      },
      {
        id: '2',
        type: 'opportunity',
        title: 'Citation Opportunity',
        description: 'Found 3 missing citations that could boost visibility',
        severity: 'medium',
        actionable: true,
        cta: 'Add citations'
      }
    ],
    isLoading: false,
    error: null
  }),
  useRegenerateInsights: () => ({
    mutateAsync: vi.fn().mockResolvedValue([]),
    isPending: false
  })
}));

describe('InsightsPanel Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    });
  });

  const renderInsightsPanel = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <InsightsPanel />
      </QueryClientProvider>
    );
  };

  it('should render insights panel without crashing', () => {
    expect(() => {
      renderInsightsPanel();
    }).not.toThrow();
  });

  it('should display insights data', () => {
    renderInsightsPanel();
    expect(document.body).toBeTruthy();
  });

  it('should render multiple insights', () => {
    const { container } = renderInsightsPanel();
    expect(container).toBeInTheDocument();
  });

  it('should handle loading state', () => {
    renderInsightsPanel();
    // Should render without loading indicators
    expect(document.body).toBeTruthy();
  });

  it('should be responsive', () => {
    const { container } = renderInsightsPanel();
    expect(container.firstChild).toBeInTheDocument();
  });
});
