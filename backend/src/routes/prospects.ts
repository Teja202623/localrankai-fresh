import express, { Request, Response } from 'express';
import { ProspectService } from '../services/prospect.service.js';

const router = express.Router();

/**
 * GET /api/prospects
 * Get all prospects with optional filtering
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { companyId, status, salesStatus } = req.query;

    const filters: any = {};
    if (companyId) filters.companyId = companyId as string;
    if (status) filters.status = status as string;
    if (salesStatus) filters.salesStatus = salesStatus as string;

    const prospects = await ProspectService.getAllProspects(filters);
    res.json({
      success: true,
      data: prospects,
      count: prospects.length,
    });
  } catch (error) {
    console.error('Error fetching prospects:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch prospects',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/prospects/:id
 * Get a single prospect by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Prospect ID is required',
      });
    }

    const prospect = await ProspectService.getProspectById(id);

    if (!prospect) {
      return res.status(404).json({
        success: false,
        error: 'Prospect not found',
      });
    }

    res.json({
      success: true,
      data: prospect,
    });
  } catch (error) {
    console.error('Error fetching prospect:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch prospect',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/prospects
 * Create a new prospect
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, trade, website, companyId, primarySuburb, status, salesStatus } =
      req.body;

    // Validation
    if (!name || !email || !companyId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, email, companyId',
      });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format',
      });
    }

    const prospect = await ProspectService.createProspect({
      name,
      email,
      phone,
      trade,
      website,
      companyId,
      primarySuburb,
      status,
      salesStatus,
    });

    res.status(201).json({
      success: true,
      message: 'Prospect created successfully',
      data: prospect,
    });
  } catch (error) {
    console.error('Error creating prospect:', error);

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
      error: 'Failed to create prospect',
      details: errorMessage,
    });
  }
});

/**
 * PUT /api/prospects/:id
 * Update an existing prospect
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Prospect ID is required',
      });
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update',
      });
    }

    // Email validation if email is being updated
    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid email format',
        });
      }
    }

    const prospect = await ProspectService.updateProspect(id, updateData);

    res.json({
      success: true,
      message: 'Prospect updated successfully',
      data: prospect,
    });
  } catch (error) {
    console.error('Error updating prospect:', error);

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
      error: 'Failed to update prospect',
      details: errorMessage,
    });
  }
});

/**
 * DELETE /api/prospects/:id
 * Delete a prospect
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Prospect ID is required',
      });
    }

    await ProspectService.deleteProspect(id);

    res.json({
      success: true,
      message: 'Prospect deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting prospect:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: errorMessage,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete prospect',
      details: errorMessage,
    });
  }
});

/**
 * PATCH /api/prospects/:id/status
 * Update prospect status
 */
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, salesStatus } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Prospect ID is required',
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required',
      });
    }

    const prospect = await ProspectService.updateProspectStatus(id, status, salesStatus);

    res.json({
      success: true,
      message: 'Prospect status updated',
      data: prospect,
    });
  } catch (error) {
    console.error('Error updating prospect status:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: errorMessage,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update prospect status',
      details: errorMessage,
    });
  }
});

/**
 * GET /api/prospects/company/:companyId
 * Get all prospects for a specific company
 */
router.get('/company/:companyId', async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        error: 'Company ID is required',
      });
    }

    const prospects = await ProspectService.getProspectsByCompany(companyId);

    res.json({
      success: true,
      data: prospects,
      count: prospects.length,
    });
  } catch (error) {
    console.error('Error fetching prospects by company:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch prospects',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/prospects/tasks/pending
 * Get all prospects with pending tasks
 */
router.get('/tasks/pending', async (req: Request, res: Response) => {
  try {
    const prospects = await ProspectService.getProspectsWithPendingTasks();

    res.json({
      success: true,
      data: prospects,
      count: prospects.length,
    });
  } catch (error) {
    console.error('Error fetching prospects with pending tasks:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch prospects',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
