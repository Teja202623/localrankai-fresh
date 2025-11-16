import { prisma } from '../lib/prisma.js';

export interface CreateCompanyInput {
  name: string;
  website?: string;
  industry?: string;
  employeeCount?: number;
  revenue?: number;
  address?: string;
  phone?: string;
  email?: string;
}

export interface UpdateCompanyInput extends Partial<CreateCompanyInput> {}

export class CompanyService {
  /**
   * Get all companies
   */
  static async getAllCompanies() {
    return prisma.company.findMany({
      include: {
        prospects: {
          orderBy: { createdAt: 'desc' },
          take: 10, // Last 10 prospects
        },
        customers: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Get a single company by ID
   */
  static async getCompanyById(id: string) {
    return prisma.company.findUnique({
      where: { id },
      include: {
        prospects: {
          orderBy: { createdAt: 'desc' },
        },
        customers: true,
      },
    });
  }

  /**
   * Create a new company
   */
  static async createCompany(data: CreateCompanyInput) {
    // Validate unique company name
    const existingCompany = await prisma.company.findUnique({
      where: { name: data.name },
    });

    if (existingCompany) {
      throw new Error(`Company with name "${data.name}" already exists`);
    }

    return prisma.company.create({
      data,
      include: {
        prospects: true,
        customers: true,
      },
    });
  }

  /**
   * Update an existing company
   */
  static async updateCompany(id: string, data: UpdateCompanyInput) {
    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new Error(`Company with ID ${id} not found`);
    }

    // If changing name, check for duplicates
    if (data.name && data.name !== company.name) {
      const existingCompany = await prisma.company.findUnique({
        where: { name: data.name },
      });

      if (existingCompany) {
        throw new Error(`Company with name "${data.name}" already exists`);
      }
    }

    return prisma.company.update({
      where: { id },
      data,
      include: {
        prospects: { take: 10, orderBy: { createdAt: 'desc' } },
        customers: true,
      },
    });
  }

  /**
   * Delete a company and all related records
   */
  static async deleteCompany(id: string) {
    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new Error(`Company with ID ${id} not found`);
    }

    // Cascade delete is handled by Prisma schema
    return prisma.company.delete({
      where: { id },
    });
  }

  /**
   * Get company by name
   */
  static async getCompanyByName(name: string) {
    return prisma.company.findUnique({
      where: { name },
      include: {
        prospects: true,
        customers: true,
      },
    });
  }
}
