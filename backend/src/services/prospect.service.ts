import { prisma } from '../lib/prisma.js';
import type { Prospect } from '../generated/prisma/models/index.js';

export interface CreateProspectInput {
  name: string;
  email: string;
  phone?: string;
  trade?: string;
  website?: string;
  companyId: string;
  primarySuburb?: string;
  status?: string;
  salesStatus?: string;
}

export interface UpdateProspectInput extends Partial<CreateProspectInput> {
  // Partial update - all fields optional
}

export class ProspectService {
  /**
   * Get all prospects with optional filtering
   */
  static async getAllProspects(filters?: {
    companyId?: string;
    status?: string;
    salesStatus?: string;
  }) {
    return prisma.prospect.findMany({
      where: filters,
      include: {
        company: true,
        emailActivities: {
          orderBy: { sentAt: 'desc' },
          take: 5, // Last 5 emails
        },
        callActivities: {
          orderBy: { scheduledAt: 'desc' },
          take: 5, // Last 5 calls
        },
        tasks: {
          where: { status: { not: 'completed' } },
          orderBy: { dueDate: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get a single prospect by ID
   */
  static async getProspectById(id: string) {
    return prisma.prospect.findUnique({
      where: { id },
      include: {
        company: true,
        emailActivities: {
          orderBy: { sentAt: 'desc' },
        },
        callActivities: {
          orderBy: { scheduledAt: 'desc' },
        },
        tasks: {
          orderBy: { dueDate: 'asc' },
        },
      },
    });
  }

  /**
   * Create a new prospect
   */
  static async createProspect(data: CreateProspectInput) {
    // Validate company exists
    const company = await prisma.company.findUnique({
      where: { id: data.companyId },
    });

    if (!company) {
      throw new Error(`Company with ID ${data.companyId} not found`);
    }

    // Validate unique email within company
    const existingProspect = await prisma.prospect.findFirst({
      where: {
        email: data.email,
        companyId: data.companyId,
      },
    });

    if (existingProspect) {
      throw new Error(`Prospect with email ${data.email} already exists in this company`);
    }

    return prisma.prospect.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        trade: data.trade,
        website: data.website,
        companyId: data.companyId,
        primarySuburb: data.primarySuburb,
        status: data.status || 'new',
        salesStatus: data.salesStatus || 'new',
      },
      include: {
        company: true,
      },
    });
  }

  /**
   * Update an existing prospect
   */
  static async updateProspect(id: string, data: UpdateProspectInput) {
    const prospect = await prisma.prospect.findUnique({
      where: { id },
    });

    if (!prospect) {
      throw new Error(`Prospect with ID ${id} not found`);
    }

    // If changing company, validate new company exists
    if (data.companyId && data.companyId !== prospect.companyId) {
      const company = await prisma.company.findUnique({
        where: { id: data.companyId },
      });

      if (!company) {
        throw new Error(`Company with ID ${data.companyId} not found`);
      }
    }

    // If changing email, check for duplicates in company
    if (data.email && data.email !== prospect.email) {
      const targetCompanyId = data.companyId || prospect.companyId;
      const existingProspect = await prisma.prospect.findFirst({
        where: {
          email: data.email,
          companyId: targetCompanyId,
        },
      });

      if (existingProspect) {
        throw new Error(`Prospect with email ${data.email} already exists in this company`);
      }
    }

    return prisma.prospect.update({
      where: { id },
      data,
      include: {
        company: true,
        emailActivities: { take: 5, orderBy: { sentAt: 'desc' } },
        callActivities: { take: 5, orderBy: { scheduledAt: 'desc' } },
        tasks: { where: { status: { not: 'completed' } } },
      },
    });
  }

  /**
   * Delete a prospect and all related records
   */
  static async deleteProspect(id: string) {
    const prospect = await prisma.prospect.findUnique({
      where: { id },
    });

    if (!prospect) {
      throw new Error(`Prospect with ID ${id} not found`);
    }

    // Cascade delete is handled by Prisma schema (onDelete: Cascade)
    return prisma.prospect.delete({
      where: { id },
    });
  }

  /**
   * Update prospect status (shorthand for common operation)
   */
  static async updateProspectStatus(id: string, status: string, salesStatus?: string) {
    return prisma.prospect.update({
      where: { id },
      data: {
        status,
        ...(salesStatus && { salesStatus }),
      },
    });
  }

  /**
   * Get prospects by company
   */
  static async getProspectsByCompany(companyId: string) {
    return prisma.prospect.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
      include: {
        company: true,
      },
    });
  }

  /**
   * Get prospects with pending tasks
   */
  static async getProspectsWithPendingTasks() {
    return prisma.prospect.findMany({
      where: {
        tasks: {
          some: {
            status: 'pending',
          },
        },
      },
      include: {
        company: true,
        tasks: {
          where: { status: 'pending' },
          orderBy: { dueDate: 'asc' },
        },
      },
    });
  }
}
