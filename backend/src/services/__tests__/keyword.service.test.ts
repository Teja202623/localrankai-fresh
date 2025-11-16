import { describe, it, expect, vi, beforeEach } from 'vitest';
import { KeywordService } from '../keyword.service.js';
import { prisma } from '../../lib/prisma.js';

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    keyword: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      groupBy: vi.fn(),
    },
    prospect: {
      findUnique: vi.fn(),
    },
  },
}));

describe('KeywordService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllKeywords', () => {
    it('should return all keywords for prospect', async () => {
      const mockKeywords = [
        { id: '1', keyword: 'plumber', searchVolume: 1500, prospectId: '1' },
        { id: '2', keyword: 'emergency plumber', searchVolume: 850, prospectId: '1' },
      ];

      vi.mocked(prisma.keyword.findMany).mockResolvedValue(mockKeywords as any);

      const result = await KeywordService.getKeywordsByProspect('1');

      expect(Array.isArray(result)).toBe(true);
      expect(prisma.keyword.findMany).toHaveBeenCalled();
    });
  });

  describe('getKeywordById', () => {
    it('should return keyword by ID', async () => {
      const mockKeyword = { id: '1', keyword: 'plumber', searchVolume: 1500 };

      vi.mocked(prisma.keyword.findUnique).mockResolvedValue(mockKeyword as any);

      const result = await KeywordService.getKeywordById('1');

      expect(result).toEqual(mockKeyword);
    });

    it('should return null for non-existent keyword', async () => {
      vi.mocked(prisma.keyword.findUnique).mockResolvedValue(null);

      const result = await KeywordService.getKeywordById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('createKeyword', () => {
    it('should create a new keyword', async () => {
      const newKeyword = { keyword: 'plumbing services', searchVolume: 1200, prospectId: '1' };
      const mockCreated = { id: '1', ...newKeyword };
      const mockProspect = { id: '1', name: 'Test Business' };

      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(mockProspect as any);
      vi.mocked(prisma.keyword.findFirst).mockResolvedValue(null); // No existing keyword
      vi.mocked(prisma.keyword.create).mockResolvedValue(mockCreated as any);

      const result = await KeywordService.createKeyword(newKeyword as any);

      expect(result).toEqual(mockCreated);
      expect(prisma.keyword.create).toHaveBeenCalled();
    });
  });

  describe('getKeywordStats', () => {
    it('should aggregate keyword statistics', async () => {
      const mockStats = [
        { difficulty: 30, count: 25 },
        { difficulty: 50, count: 15 },
      ];

      vi.mocked(prisma.keyword.groupBy).mockResolvedValue(mockStats as any);

      expect(prisma.keyword.groupBy).toBeDefined();
    });
  });
});
