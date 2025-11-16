import express, { Request, Response } from 'express';
import { CompanyService } from '../services/company.service.js';

const router = express.Router();

/**
 * GET /api/companies
 * Get all companies
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const companies = await CompanyService.getAllCompanies();
    res.json({
      success: true,
      data: companies,
      count: companies.length,
    });
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch companies',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/companies/:id
 * Get a single company by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Company ID is required',
      });
    }

    const company = await CompanyService.getCompanyById(id);

    if (!company) {
      return res.status(404).json({
        success: false,
        error: 'Company not found',
      });
    }

    res.json({
      success: true,
      data: company,
    });
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch company',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/companies
 * Create a new company
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, website, industry, employeeCount, revenue, address, phone, email } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Company name is required',
      });
    }

    const company = await CompanyService.createCompany({
      name,
      website,
      industry,
      employeeCount,
      revenue,
      address,
      phone,
      email,
    });

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: company,
    });
  } catch (error) {
    console.error('Error creating company:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('already exists')) {
      return res.status(409).json({
        success: false,
        error: errorMessage,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create company',
      details: errorMessage,
    });
  }
});

/**
 * PUT /api/companies/:id
 * Update an existing company
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Company ID is required',
      });
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update',
      });
    }

    const company = await CompanyService.updateCompany(id, updateData);

    res.json({
      success: true,
      message: 'Company updated successfully',
      data: company,
    });
  } catch (error) {
    console.error('Error updating company:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: errorMessage,
      });
    }

    if (errorMessage.includes('already exists')) {
      return res.status(409).json({
        success: false,
        error: errorMessage,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update company',
      details: errorMessage,
    });
  }
});

/**
 * DELETE /api/companies/:id
 * Delete a company
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Company ID is required',
      });
    }

    await CompanyService.deleteCompany(id);

    res.json({
      success: true,
      message: 'Company deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting company:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: errorMessage,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete company',
      details: errorMessage,
    });
  }
});

export default router;
