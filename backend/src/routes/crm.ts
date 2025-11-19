import { Router, type Request, type Response } from 'express';
import { ProspectService } from '../services/prospect.service.js';
import { CompanyService } from '../services/company.service.js';

const router = Router();

/**
 * GET /api/crm/dashboard/metrics
 * Get CRM dashboard metrics (prospects, customers, emails, calls)
 */
router.get('/dashboard/metrics', async (req: Request, res: Response) => {
  try {
    const prospects = await ProspectService.getAllProspects();
    
    // Calculate metrics from prospects data
    const contacted = prospects.filter(p => p.status === 'contacted').length;
    const interested = prospects.filter(p => p.salesStatus === 'interested').length;
    const closedWon = prospects.filter(p => p.salesStatus === 'proposal' || p.salesStatus === 'closed').length;
    
    const totalEmailsSent = prospects.reduce((sum, p) => sum + (p.emailsSentCount || 0), 0);
    const totalEmailsOpened = prospects.reduce((sum, p) => sum + (p.emailsOpenedCount || 0), 0);
    const totalEmailsReplied = prospects.reduce((sum, p) => sum + (p.emailsRepliedCount || 0), 0);
    const totalCallsScheduled = prospects.reduce((sum, p) => sum + (p.callsScheduledCount || 0), 0);
    const totalCallsCompleted = prospects.reduce((sum, p) => sum + (p.callsCompletedCount || 0), 0);
    
    const metrics = {
      prospects: {
        total: prospects.length,
        contacted,
        interested,
        closedWon,
        conversionRate: prospects.length > 0 ? ((closedWon / prospects.length) * 100).toFixed(1) + '%' : '0%',
      },
      customers: {
        total: closedWon,
        monthlyRevenue: closedWon * 5000, // Estimated revenue per customer
      },
      emails: {
        sent: totalEmailsSent,
        opened: totalEmailsOpened,
        replied: totalEmailsReplied,
        openRate: totalEmailsSent > 0 ? ((totalEmailsOpened / totalEmailsSent) * 100).toFixed(1) + '%' : '0%',
        replyRate: totalEmailsSent > 0 ? ((totalEmailsReplied / totalEmailsSent) * 100).toFixed(1) + '%' : '0%',
      },
      calls: {
        scheduled: totalCallsScheduled,
        completed: totalCallsCompleted,
      },
    };
    
    res.json(metrics);
  } catch (error) {
    console.error('Error fetching CRM metrics:', error);
    res.status(500).json({
      error: 'Failed to fetch CRM metrics',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/crm/pipeline
 * Get pipeline data with stage distribution
 */
router.get('/pipeline', async (req: Request, res: Response) => {
  try {
    const prospects = await ProspectService.getAllProspects();
    
    // Map prospect status to pipeline stages
    const pipeline: Record<string, number> = {
      new: prospects.filter(p => p.status === 'new').length,
      contacted: prospects.filter(p => p.status === 'contacted').length,
      replied: prospects.filter(p => p.salesStatus === 'interested').length,
      scheduled: prospects.filter(p => p.callsScheduledCount && p.callsScheduledCount > 0).length,
      called: prospects.filter(p => p.callsCompletedCount && p.callsCompletedCount > 0).length,
      proposal: prospects.filter(p => p.salesStatus === 'proposal').length,
      closed_won: prospects.filter(p => p.salesStatus === 'closed').length,
      closed_lost: 0,
    };
    
    const total = prospects.length;
    const closedWon = pipeline.closed_won;
    const conversionRate = total > 0 ? ((closedWon / total) * 100).toFixed(1) + '%' : '0%';
    
    res.json({
      pipeline,
      total,
      conversionRate,
    });
  } catch (error) {
    console.error('Error fetching pipeline data:', error);
    res.status(500).json({
      error: 'Failed to fetch pipeline data',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/crm/leads
 * Get all leads/prospects with filtering options
 */
router.get('/leads', async (req: Request, res: Response) => {
  try {
    const { status, salesStatus, companyId } = req.query;

    const filters: any = {};
    if (status) filters.status = status as string;
    if (salesStatus) filters.salesStatus = salesStatus as string;
    if (companyId) filters.companyId = companyId as string;

    const prospects = await ProspectService.getAllProspects(filters);

    res.json({
      success: true,
      prospects: prospects,
      count: prospects.length,
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({
      error: 'Failed to fetch leads',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/crm/companies
 * Get all companies with optional filtering
 */
router.get('/companies', async (req: Request, res: Response) => {
  try {
    const { industry, search } = req.query;

    let companies = await CompanyService.getAllCompanies();

    // Apply filters
    if (industry) {
      companies = companies.filter(c => c.industry?.toLowerCase() === (industry as string).toLowerCase());
    }

    if (search) {
      const searchLower = (search as string).toLowerCase();
      companies = companies.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        c.website?.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      success: true,
      companies,
      count: companies.length,
    });
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({
      error: 'Failed to fetch companies',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/crm/companies/industries/list
 * Get list of unique industries from companies
 */
router.get('/companies/industries/list', async (req: Request, res: Response) => {
  try {
    const companies = await CompanyService.getAllCompanies();
    const industries = [...new Set(companies.map(c => c.industry).filter(Boolean))];

    res.json({
      success: true,
      industries: industries.sort(),
    });
  } catch (error) {
    console.error('Error fetching industries:', error);
    res.status(500).json({
      error: 'Failed to fetch industries',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/crm/companies
 * Create a new company
 */
router.post('/companies', async (req: Request, res: Response) => {
  try {
    const companyData = req.body;
    const company = await CompanyService.createCompany(companyData);

    res.status(201).json({
      success: true,
      company,
    });
  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({
      error: 'Failed to create company',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
