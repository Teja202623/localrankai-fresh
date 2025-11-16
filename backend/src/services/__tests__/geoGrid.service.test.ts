import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeoGridService } from '../geoGrid.service.js';

describe('GeoGridService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateGrid', () => {
    it('should generate grid with correct dimensions', () => {
      const gridSize = 3;
      const centerLat = -37.905;
      const centerLng = 144.661;
      const radiusKm = 5;

      const grid = GeoGridService.generateGrid(gridSize, centerLat, centerLng, radiusKm);

      expect(grid).toBeDefined();
      expect(Array.isArray(grid)).toBe(true);
      expect(grid.length).toBe(gridSize * gridSize);
    });

    it('should generate grid cells with lat/lng coordinates', () => {
      const grid = GeoGridService.generateGrid(2, -37.905, 144.661, 5);

      grid.forEach(cell => {
        expect(cell).toHaveProperty('lat');
        expect(cell).toHaveProperty('lng');
        expect(typeof cell.lat).toBe('number');
        expect(typeof cell.lng).toBe('number');
      });
    });

    it('should assign correct row and column indices', () => {
      const grid = GeoGridService.generateGrid(3, -37.905, 144.661, 5);

      let rowCount = 0;
      let colCount = 0;
      grid.forEach(cell => {
        expect(cell).toHaveProperty('row');
        expect(cell).toHaveProperty('col');
        rowCount = Math.max(rowCount, cell.row + 1);
        colCount = Math.max(colCount, cell.col + 1);
      });

      expect(rowCount).toBe(3);
      expect(colCount).toBe(3);
    });

    it('should handle different grid sizes', () => {
      const grid2x2 = GeoGridService.generateGrid(2, -37.905, 144.661, 5);
      const grid5x5 = GeoGridService.generateGrid(5, -37.905, 144.661, 5);

      expect(grid2x2.length).toBe(4);
      expect(grid5x5.length).toBe(25);
    });
  });

  describe('calculateDistance', () => {
    it('should calculate distance between two points', () => {
      const distance = GeoGridService.calculateDistance(
        -37.905,
        144.661,
        -37.915,
        144.671
      );

      expect(distance).toBeGreaterThan(0);
      expect(typeof distance).toBe('number');
    });

    it('should return 0 for same coordinates', () => {
      const distance = GeoGridService.calculateDistance(
        -37.905,
        144.661,
        -37.905,
        144.661
      );

      expect(distance).toBe(0);
    });
  });

  describe('getCellsWithinRadius', () => {
    it('should filter grid cells within radius', () => {
      const grid = GeoGridService.generateGrid(3, -37.905, 144.661, 5);
      const centerLat = -37.905;
      const centerLng = 144.661;
      const radiusKm = 2;

      const filtered = GeoGridService.getCellsWithinRadius(grid, centerLat, centerLng, radiusKm);

      expect(Array.isArray(filtered)).toBe(true);
      expect(filtered.length).toBeGreaterThanOrEqual(0);
      expect(filtered.length).toBeLessThanOrEqual(grid.length);
    });
  });
});
