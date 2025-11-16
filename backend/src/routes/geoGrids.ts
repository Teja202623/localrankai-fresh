import { Router, type Request, type Response } from 'express'
import { GeoGridService } from '../services/geoGrid.service.js'

const router = Router()

/**
 * GET /api/geo-grids/prospect/:prospectId
 * Get all geo-grids for a prospect
 */
router.get('/prospect/:prospectId', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const grids = await GeoGridService.getGridsByProspect(prospectId)
    res.json(grids)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/geo-grids/:id
 * Get a single geo-grid
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const grid = await GeoGridService.getGridById(id)
    if (!grid) {
      return res.status(404).json({ error: 'GeoGrid not found' })
    }
    res.json(grid)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/geo-grids
 * Create a new geo-grid
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { prospectId, latitude, longitude, radius, gridHealth } = req.body

    if (!prospectId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'prospectId, latitude, and longitude are required' })
    }

    const grid = await GeoGridService.createGeoGrid({
      prospectId,
      latitude,
      longitude,
      radius,
      gridHealth,
    })

    res.status(201).json(grid)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * PUT /api/geo-grids/:id
 * Update a geo-grid
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { latitude, longitude, radius, gridHealth, coverage, competitorsCount, marketShare, localRankings, competitorData } = req.body

    const grid = await GeoGridService.updateGeoGrid(id, {
      latitude,
      longitude,
      radius,
      gridHealth,
      coverage,
      competitorsCount,
      marketShare,
      localRankings,
      competitorData,
    })

    res.json(grid)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * DELETE /api/geo-grids/:id
 * Delete a geo-grid
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const deleted = await GeoGridService.deleteGeoGrid(id)
    res.json(deleted)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * GET /api/geo-grids/prospect/:prospectId/coverage
 * Get coverage summary
 */
router.get('/prospect/:prospectId/coverage', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const summary = await GeoGridService.getCoverageSummary(prospectId)
    res.json(summary)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/geo-grids/prospect/:prospectId/unhealthy
 * Get unhealthy grids
 */
router.get('/prospect/:prospectId/unhealthy', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const threshold = req.query.threshold ? parseInt(req.query.threshold as string) : 50
    const grids = await GeoGridService.getUnhealthyGrids(prospectId, threshold)
    res.json(grids)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/geo-grids/prospect/:prospectId/avg-health
 * Get average grid health
 */
router.get('/prospect/:prospectId/avg-health', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const avgHealth = await GeoGridService.getAverageGridHealth(prospectId)
    res.json({ avgHealth })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * PATCH /api/geo-grids/:id/local-rankings
 * Update local rankings
 */
router.patch('/:id/local-rankings', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { rankings } = req.body

    if (!Array.isArray(rankings)) {
      return res.status(400).json({ error: 'rankings must be an array' })
    }

    const grid = await GeoGridService.updateLocalRankings(id, rankings)
    res.json(grid)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * PATCH /api/geo-grids/:id/competitor-data
 * Update competitor data
 */
router.patch('/:id/competitor-data', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { competitors } = req.body

    if (!Array.isArray(competitors)) {
      return res.status(400).json({ error: 'competitors must be an array' })
    }

    const grid = await GeoGridService.updateCompetitorData(id, competitors)
    res.json(grid)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * GET /api/geo-grids/prospect/:prospectId/near
 * Get grids near a coordinate
 */
router.get('/prospect/:prospectId/near', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const { latitude, longitude, radius } = req.query

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'latitude and longitude query params are required' })
    }

    const grids = await GeoGridService.getGridsNearCoordinate(
      prospectId,
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      radius ? parseInt(radius as string) : 10
    )
    res.json(grids)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

export default router
