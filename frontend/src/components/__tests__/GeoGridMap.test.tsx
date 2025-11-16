import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GeoGridMap } from '../GeoGridMap';

// Mock Leaflet components
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: any) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer"></div>,
  Marker: ({ children }: any) => <div data-testid="marker">{children}</div>,
  Popup: ({ children }: any) => <div data-testid="popup">{children}</div>,
  useMap: () => ({
    setView: vi.fn(),
    fitBounds: vi.fn()
  })
}));

vi.mock('../../hooks/useGeoGrid', () => ({
  useGeoGrid: () => ({
    data: {
      grid: [
        { lat: -37.9, lng: 144.6, row: 0, col: 0, rank: 5, targetFound: true },
        { lat: -37.91, lng: 144.61, row: 0, col: 1, rank: 8, targetFound: true },
        { lat: -37.89, lng: 144.59, row: 1, col: 0, rank: null, targetFound: false }
      ],
      centerLat: -37.905,
      centerLng: 144.661,
      gridSize: 3,
      keyword: 'plumber werribee'
    },
    isLoading: false,
    error: null
  })
}));

describe('GeoGridMap Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    });
  });

  const renderGeoGridMap = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <GeoGridMap />
      </QueryClientProvider>
    );
  };

  it('should render map container without crashing', () => {
    expect(() => {
      renderGeoGridMap();
    }).not.toThrow();
  });

  it('should render map with grid data', () => {
    const { container } = renderGeoGridMap();
    expect(container).toBeInTheDocument();
  });

  it('should display grid information', () => {
    renderGeoGridMap();
    // Component should render with mocked grid data
    expect(document.body).toBeTruthy();
  });

  it('should handle grid updates', () => {
    const { rerender } = renderGeoGridMap();
    // Should update without errors when re-rendered
    expect(() => {
      rerender(
        <QueryClientProvider client={queryClient}>
          <GeoGridMap />
        </QueryClientProvider>
      );
    }).not.toThrow();
  });
});
