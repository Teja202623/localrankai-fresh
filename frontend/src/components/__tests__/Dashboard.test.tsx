import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from '../Dashboard';

// Mock child components
vi.mock('../MetricCard', () => ({
  MetricCard: ({ title, value }: any) => <div data-testid="metric-card">{title}: {value}</div>,
}));

vi.mock('../YourRankingsCard', () => ({
  YourRankingsCard: () => <div data-testid="your-rankings">Your Rankings</div>,
}));

vi.mock('../GMBHealthCard', () => ({
  GMBHealthCard: () => <div data-testid="gmb-health">GMB Health</div>,
}));

vi.mock('../InsightsPanel', () => ({
  InsightsPanel: () => <div data-testid="insights">Insights</div>,
}));

describe('Dashboard Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  const renderDashboard = (props = {}) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <Dashboard {...props} />
      </QueryClientProvider>
    );
  };

  it('should render dashboard container', () => {
    renderDashboard();
    const dashboard = screen.getByTestId('dashboard');
    expect(dashboard).toBeInTheDocument();
  });

  it('should display metric cards', () => {
    renderDashboard();
    const cards = screen.getAllByTestId('metric-card');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('should display your rankings card', () => {
    renderDashboard();
    expect(screen.getByTestId('your-rankings')).toBeInTheDocument();
  });

  it('should display GMB health card', () => {
    renderDashboard();
    expect(screen.getByTestId('gmb-health')).toBeInTheDocument();
  });

  it('should display insights panel', () => {
    renderDashboard();
    expect(screen.getByTestId('insights')).toBeInTheDocument();
  });

  it('should have correct CSS classes', () => {
    renderDashboard();
    const dashboard = screen.getByTestId('dashboard');
    expect(dashboard).toHaveClass('dashboard');
  });

  it('should render without crashing with empty props', () => {
    expect(() => {
      renderDashboard({});
    }).not.toThrow();
  });
});
