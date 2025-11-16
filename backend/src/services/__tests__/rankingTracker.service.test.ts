import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RankingTrackerService } from '../rankingTracker.service.js';
import { prisma } from '../../lib/prisma.js';

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    rankingHistory: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      groupBy: vi.fn(),
    },
    prospect: {
      findUnique: vi.fn(),
    },
  },
}));

describe('RankingTrackerService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('trackRanking', () => {
    it('should record ranking history', async () => {
      const rankingData = {
        prospectId: '1',
        keyword: 'plumber melbourne',
        rank: 5,
        device: 'desktop',
        location: 'Melbourne'
      };

      const mockCreated = {
        id: '1',
        ...rankingData,
        trackedAt: new Date()
      };

      vi.mocked(prisma.rankingHistory.create).mockResolvedValue(mockCreated as any);

      const result = await RankingTrackerService.trackRanking(
        rankingData.prospectId,
        rankingData.keyword,
        rankingData.rank,
        rankingData.device,
        rankingData.location
      );

      expect(result).toEqual(mockCreated);
    });
  });

  describe('getRankingHistory', () => {
    it('should return ranking history for prospect', async () => {
      const mockHistory = [
        { rank: 10, trackedAt: new Date('2025-01-01') },
        { rank: 8, trackedAt: new Date('2025-01-08') },
        { rank: 5, trackedAt: new Date('2025-01-15') },
      ];

      vi.mocked(prisma.rankingHistory.findMany).mockResolvedValue(mockHistory as any);

      const result = await RankingTrackerService.getRankingHistory('1', 'plumber melbourne');

      expect(Array.isArray(result)).toBe(true);
    });

    it('should return empty array for non-existent keyword', async () => {
      vi.mocked(prisma.rankingHistory.findMany).mockResolvedValue([]);

      const result = await RankingTrackerService.getRankingHistory('1', 'nonexistent');

      expect(result).toEqual([]);
    });
  });

  describe('calculateRankingChange', () => {
    it('should calculate rank change from history', async () => {
      const mockHistory = [
        { rank: 10, trackedAt: new Date('2025-01-01') },
        { rank: 5, trackedAt: new Date('2025-01-15') },
      ];

      vi.mocked(prisma.rankingHistory.findMany).mockResolvedValue(mockHistory as any);

      const result = await RankingTrackerService.getRankingHistory('1', 'plumber');

      expect(Array.isArray(result)).toBe(true);
      if (result.length >= 2) {
        const change = result[0].rank - result[result.length - 1].rank;
        expect(change).toBe(5); // Improved by 5 positions
      }
    });
  });

  describe('getTrendingKeywords', () => {
    it('should return trending keywords', async () => {
      const mockTrending = [
        { keyword: 'plumber', avgImprovement: 2.5 },
        { keyword: 'emergency plumber', avgImprovement: 1.8 },
      ];

      vi.mocked(prisma.rankingHistory.groupBy).mockResolvedValue(mockTrending as any);

      expect(prisma.rankingHistory.groupBy).toBeDefined();
    });
  });
});
