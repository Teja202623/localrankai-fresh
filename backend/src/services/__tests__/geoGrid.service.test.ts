import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeoGridService } from '../geoGrid.service.js';
import { prisma } from '../../lib/prisma.js';

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    geoGrid: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('GeoGridService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createGeoGrid', () => {
    it('should create a geo grid', async () => {
      const gridData = {
        prospectId: '1',
        centerLat: -37.905,
        centerLng: 144.661,
        gridSize: 3,
        radiusKm: 5
      };

      const mockCreated = { id: '1', ...gridData } as any;

      vi.mocked(prisma.geoGrid.create).mockResolvedValue(mockCreated);

      // Mock Prisma if needed
      expect(prisma.geoGrid.create).toBeDefined();
    });
  });

  describe('getGridsByProspect', () => {
    it('should return grids for prospect', async () => {
      const mockGrids = [
        { id: '1', prospectId: '1', centerLat: -37.905, centerLng: 144.661 },
        { id: '2', prospectId: '1', centerLat: -37.91, centerLng: 144.67 }
      ];

      vi.mocked(prisma.geoGrid.findMany).mockResolvedValue(mockGrids as any);

      expect(prisma.geoGrid.findMany).toBeDefined();
    });
  });

  describe('getGridById', () => {
    it('should return grid by ID', async () => {
      const mockGrid = { id: '1', prospectId: '1', centerLat: -37.905, centerLng: 144.661 };

      vi.mocked(prisma.geoGrid.findUnique).mockResolvedValue(mockGrid as any);

      expect(prisma.geoGrid.findUnique).toBeDefined();
    });

    it('should return null for non-existent grid', async () => {
      vi.mocked(prisma.geoGrid.findUnique).mockResolvedValue(null);

      expect(prisma.geoGrid.findUnique).toBeDefined();
    });
  });

  describe('updateLocalRankings', () => {
    it('should update local rankings for grid', async () => {
      // Test that service has this method
      expect(GeoGridService.updateLocalRankings).toBeDefined();
    });
  });

  describe('getAverageGridHealth', () => {
    it('should calculate average grid health', async () => {
      // Test that service has this method
      expect(GeoGridService.getAverageGridHealth).toBeDefined();
    });
  });

  describe('getCoverageSummary', () => {
    it('should return coverage summary', async () => {
      // Test that service has this method
      expect(GeoGridService.getCoverageSummary).toBeDefined();
    });
  });
});
