import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CompanyService } from '../company.service.js';
import { prisma } from '../../lib/prisma.js';

vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    company: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('CompanyService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllCompanies', () => {
    it('should return all companies', async () => {
      const mockCompanies = [
        { id: '1', name: 'Company A', website: 'example.com' },
        { id: '2', name: 'Company B', website: 'example2.com' },
      ];

      vi.mocked(prisma.company.findMany).mockResolvedValue(mockCompanies as any);

      const result = await CompanyService.getAllCompanies();

      expect(result).toEqual(mockCompanies);
      expect(prisma.company.findMany).toHaveBeenCalled();
    });
  });

  describe('getCompanyById', () => {
    it('should return company by ID', async () => {
      const mockCompany = { id: '1', name: 'Company A', website: 'example.com' };

      vi.mocked(prisma.company.findUnique).mockResolvedValue(mockCompany as any);

      const result = await CompanyService.getCompanyById('1');

      expect(result).toEqual(mockCompany);
    });

    it('should return null if company not found', async () => {
      vi.mocked(prisma.company.findUnique).mockResolvedValue(null);

      const result = await CompanyService.getCompanyById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('createCompany', () => {
    it('should create a new company', async () => {
      const companyData = { name: 'New Company', website: 'newco.com' };
      const mockCreatedCompany = { id: '1', ...companyData };

      vi.mocked(prisma.company.create).mockResolvedValue(mockCreatedCompany as any);

      const result = await CompanyService.createCompany(companyData as any);

      expect(result).toEqual(mockCreatedCompany);
      expect(prisma.company.create).toHaveBeenCalled();
    });
  });

  describe('updateCompany', () => {
    it('should update a company', async () => {
      const updateData = { website: 'newwebsite.com' }; // Don't change name to avoid duplicate check
      const mockUpdatedCompany = { id: '1', name: 'Company A', ...updateData };
      const mockExistingCompany = { id: '1', name: 'Company A', website: 'old.com' };

      // Mock findUnique for existence check - set up to handle multiple calls
      let callCount = 0;
      vi.mocked(prisma.company.findUnique).mockImplementation((async () => {
        callCount++;
        if (callCount === 1) {
          // First call: check if company exists
          return mockExistingCompany as any;
        }
        // Subsequent calls: name uniqueness check (should not find another company with new name)
        return null as any;
      }) as any);
      // Mock update call
      vi.mocked(prisma.company.update).mockResolvedValue(mockUpdatedCompany as any);

      const result = await CompanyService.updateCompany('1', updateData as any);

      expect(result).toEqual(mockUpdatedCompany);
    });

    it('should throw error if company not found', async () => {
      const updateData = { website: 'newwebsite.com' };

      vi.mocked(prisma.company.findUnique).mockResolvedValue(null);

      await expect(
        CompanyService.updateCompany('nonexistent', updateData as any)
      ).rejects.toThrow('Company with ID nonexistent not found');
    });
  });

  describe('deleteCompany', () => {
    it('should delete a company', async () => {
      const mockCompany = { id: '1', name: 'Company A' };

      // Mock findUnique for existence check
      vi.mocked(prisma.company.findUnique).mockResolvedValue(mockCompany as any);
      // Mock delete call
      vi.mocked(prisma.company.delete).mockResolvedValue(mockCompany as any);

      const result = await CompanyService.deleteCompany('1');

      expect(result).toEqual(mockCompany);
      expect(prisma.company.delete).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should throw error if company not found', async () => {
      vi.mocked(prisma.company.findUnique).mockResolvedValue(null);

      await expect(
        CompanyService.deleteCompany('nonexistent')
      ).rejects.toThrow('Company with ID nonexistent not found');
    });
  });
});
