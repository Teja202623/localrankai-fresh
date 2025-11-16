import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ProspectService } from '../prospect.service.js';
import { prisma } from '../../lib/prisma.js';

// Mock Prisma
vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    prospect: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    company: {
      findUnique: vi.fn(),
    },
  },
}));

describe('ProspectService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllProspects', () => {
    it('should return all prospects without filters', async () => {
      const mockProspects = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          company: { id: 'c1', name: 'Company 1' },
        },
        {
          id: '2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          company: { id: 'c1', name: 'Company 1' },
        },
      ];

      vi.mocked(prisma.prospect.findMany).mockResolvedValue(mockProspects as any);

      const result = await ProspectService.getAllProspects();

      expect(result).toEqual(mockProspects);
      expect(prisma.prospect.findMany).toHaveBeenCalledWith({
        where: undefined,
        include: {
          company: true,
          emailActivities: { orderBy: { sentAt: 'desc' }, take: 5 },
          callActivities: { orderBy: { scheduledAt: 'desc' }, take: 5 },
          tasks: { where: { status: { not: 'completed' } }, orderBy: { dueDate: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should apply filters to getAllProspects', async () => {
      const mockProspects = [
        { id: '1', name: 'John Doe', status: 'contacted', companyId: 'c1' },
      ];

      vi.mocked(prisma.prospect.findMany).mockResolvedValue(mockProspects as any);

      const filters = { status: 'contacted', companyId: 'c1' };
      const result = await ProspectService.getAllProspects(filters);

      expect(result).toEqual(mockProspects);
      expect(prisma.prospect.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: filters,
        })
      );
    });
  });

  describe('getProspectById', () => {
    it('should return prospect by ID', async () => {
      const mockProspect = {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        company: { id: 'c1', name: 'Company 1' },
      };

      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(mockProspect as any);

      const result = await ProspectService.getProspectById('1');

      expect(result).toEqual(mockProspect);
      expect(prisma.prospect.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          company: true,
          emailActivities: { orderBy: { sentAt: 'desc' } },
          callActivities: { orderBy: { scheduledAt: 'desc' } },
          tasks: { orderBy: { dueDate: 'asc' } },
        },
      });
    });

    it('should return null if prospect not found', async () => {
      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(null);

      const result = await ProspectService.getProspectById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('createProspect', () => {
    it('should create a new prospect', async () => {
      const mockCompany = { id: 'c1', name: 'Company 1' };
      const prospectData = {
        name: 'John Doe',
        email: 'john@example.com',
        companyId: 'c1',
        phone: '123-456-7890',
      };

      const mockCreatedProspect = {
        id: '1',
        ...prospectData,
        status: 'new',
        salesStatus: 'new',
        company: mockCompany,
      };

      vi.mocked(prisma.company.findUnique).mockResolvedValue(mockCompany as any);
      vi.mocked(prisma.prospect.findFirst).mockResolvedValue(null);
      vi.mocked(prisma.prospect.create).mockResolvedValue(mockCreatedProspect as any);

      const result = await ProspectService.createProspect(prospectData);

      expect(result).toEqual(mockCreatedProspect);
      expect(prisma.prospect.create).toHaveBeenCalled();
    });

    it('should throw error if company does not exist', async () => {
      vi.mocked(prisma.company.findUnique).mockResolvedValue(null);

      const prospectData = {
        name: 'John Doe',
        email: 'john@example.com',
        companyId: 'nonexistent',
      };

      await expect(ProspectService.createProspect(prospectData)).rejects.toThrow(
        'Company with ID nonexistent not found'
      );
    });

    it('should throw error if email already exists in company', async () => {
      const mockCompany = { id: 'c1', name: 'Company 1' };
      const existingProspect = { id: '1', email: 'john@example.com', companyId: 'c1' };

      vi.mocked(prisma.company.findUnique).mockResolvedValue(mockCompany as any);
      vi.mocked(prisma.prospect.findFirst).mockResolvedValue(existingProspect as any);

      const prospectData = {
        name: 'John Doe',
        email: 'john@example.com',
        companyId: 'c1',
      };

      await expect(ProspectService.createProspect(prospectData)).rejects.toThrow(
        'Prospect with email john@example.com already exists in this company'
      );
    });
  });

  describe('updateProspect', () => {
    it('should update an existing prospect', async () => {
      const existingProspect = { id: '1', name: 'John Doe', status: 'new' };
      const updatedProspect = { ...existingProspect, status: 'contacted' };

      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(existingProspect as any);
      vi.mocked(prisma.prospect.update).mockResolvedValue(updatedProspect as any);

      const result = await ProspectService.updateProspect('1', { status: 'contacted' });

      expect(result).toEqual(updatedProspect);
      expect(prisma.prospect.update).toHaveBeenCalled();
    });

    it('should throw error if prospect does not exist', async () => {
      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(null);

      await expect(ProspectService.updateProspect('nonexistent', { status: 'contacted' })).rejects.toThrow(
        'Prospect with ID nonexistent not found'
      );
    });
  });

  describe('deleteProspect', () => {
    it('should delete a prospect', async () => {
      const mockProspect = { id: '1', name: 'John Doe' };

      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(mockProspect as any);
      vi.mocked(prisma.prospect.delete).mockResolvedValue(mockProspect as any);

      const result = await ProspectService.deleteProspect('1');

      expect(result).toEqual(mockProspect);
      expect(prisma.prospect.delete).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should throw error if prospect does not exist', async () => {
      vi.mocked(prisma.prospect.findUnique).mockResolvedValue(null);

      await expect(ProspectService.deleteProspect('nonexistent')).rejects.toThrow(
        'Prospect with ID nonexistent not found'
      );
    });
  });

  describe('updateProspectStatus', () => {
    it('should update prospect status', async () => {
      const updatedProspect = { id: '1', status: 'contacted', salesStatus: 'interested' };

      vi.mocked(prisma.prospect.update).mockResolvedValue(updatedProspect as any);

      const result = await ProspectService.updateProspectStatus('1', 'contacted', 'interested');

      expect(result).toEqual(updatedProspect);
      expect(prisma.prospect.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { status: 'contacted', salesStatus: 'interested' },
      });
    });
  });

  describe('getProspectsByCompany', () => {
    it('should return prospects for a specific company', async () => {
      const mockProspects = [
        { id: '1', name: 'John Doe', companyId: 'c1' },
        { id: '2', name: 'Jane Smith', companyId: 'c1' },
      ];

      vi.mocked(prisma.prospect.findMany).mockResolvedValue(mockProspects as any);

      const result = await ProspectService.getProspectsByCompany('c1');

      expect(result).toEqual(mockProspects);
    });
  });
});
