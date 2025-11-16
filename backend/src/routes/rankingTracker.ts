import { Router, type Request, type Response } from 'express'
import { RankingTrackerService } from '../services/rankingTracker.service.js'
import { dataForSEOService } from '../services/dataforseo.service.js'

const router = Router()

/**
 * POST /api/ranking-tracker/prospect/:prospectId/update
 * Update rankings for a prospect from DataForSEO
 */
router.post('/prospect/:prospectId/update', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const { websiteUrl } = req.body

    if (!dataForSEOService.isConfigured()) {
      return res.status(503).json({
        error: 'DataForSEO not configured. Set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD environment variables.',
      })
    }

    const result = await RankingTrackerService.updateProspectRankings(prospectId, websiteUrl)
    res.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * POST /api/ranking-tracker/prospect/:prospectId/update-competitors
 * Update competitor rankings for a prospect
 */
router.post('/prospect/:prospectId/update-competitors', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params

    if (!dataForSEOService.isConfigured()) {
      return res.status(503).json({
        error: 'DataForSEO not configured',
      })
    }

    const result = await RankingTrackerService.updateCompetitorRankings(prospectId)
    res.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * POST /api/ranking-tracker/batch-update
 * Update rankings for multiple prospects
 */
router.post('/batch-update', async (req: Request, res: Response) => {
  try {
    const { prospectIds } = req.body

    if (!Array.isArray(prospectIds)) {
      return res.status(400).json({ error: 'prospectIds must be an array' })
    }

    if (!dataForSEOService.isConfigured()) {
      return res.status(503).json({
        error: 'DataForSEO not configured',
      })
    }

    const results = await RankingTrackerService.batchUpdateProspectRankings(prospectIds)
    res.json({
      total: results.length,
      successful: results.filter((r) => r.errors.length === 0).length,
      failed: results.filter((r) => r.errors.length > 0).length,
      results,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * GET /api/ranking-tracker/prospect/:prospectId/report
 * Get comprehensive ranking report for a prospect
 */
router.get('/prospect/:prospectId/report', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const report = await RankingTrackerService.generateRankingReport(prospectId)
    res.json(report)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 500
    res.status(statusCode).json({ error: message })
  }
})

/**
 * GET /api/ranking-tracker/prospect/:prospectId/opportunities
 * Get ranking opportunities (keywords close to top 10)
 */
router.get('/prospect/:prospectId/opportunities', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const opportunities = await RankingTrackerService.findRankingOpportunities(prospectId)
    res.json(opportunities)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/ranking-tracker/prospect/:prospectId/threats
 * Get ranking threats (dropping positions)
 */
router.get('/prospect/:prospectId/threats', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const days = req.query.days ? parseInt(req.query.days as string) : 7
    const threats = await RankingTrackerService.findRankingThreats(prospectId, days)
    res.json(threats)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/ranking-tracker/prospect/:prospectId/trend
 * Get ranking trend over time
 */
router.get('/prospect/:prospectId/trend', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const trend = await RankingTrackerService.calculateRankingTrend(prospectId)
    res.json(trend)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/ranking-tracker/datasource/health
 * Check DataForSEO API health
 */
router.get('/datasource/health', async (req: Request, res: Response) => {
  try {
    const isHealthy = await dataForSEOService.healthCheck()
    const isConfigured = dataForSEOService.isConfigured()

    res.json({
      datasource: 'DataForSEO',
      configured: isConfigured,
      healthy: isHealthy,
      status: isConfigured ? (isHealthy ? 'connected' : 'error') : 'not_configured',
    })
  } catch (error) {
    res.json({
      datasource: 'DataForSEO',
      configured: dataForSEOService.isConfigured(),
      healthy: false,
      status: 'error',
    })
  }
})

/**
 * POST /api/ranking-tracker/keyword-search
 * Search SERP for a keyword (for testing/demo)
 */
router.post('/keyword-search', async (req: Request, res: Response) => {
  try {
    const { keyword, location } = req.body

    if (!keyword) {
      return res.status(400).json({ error: 'keyword parameter is required' })
    }

    if (!dataForSEOService.isConfigured()) {
      return res.status(503).json({
        error: 'DataForSEO not configured',
      })
    }

    const serpData = await dataForSEOService.getGoogleSerp(keyword, location)
    res.json({
      keyword,
      location: location || 'United States',
      resultCount: serpData.length,
      results: serpData.slice(0, 20), // Top 20 results
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * POST /api/ranking-tracker/competitor-search
 * Get competitor rankings for a keyword
 */
router.post('/competitor-search', async (req: Request, res: Response) => {
  try {
    const { keyword, location } = req.body

    if (!keyword) {
      return res.status(400).json({ error: 'keyword parameter is required' })
    }

    if (!dataForSEOService.isConfigured()) {
      return res.status(503).json({
        error: 'DataForSEO not configured',
      })
    }

    const competitors = await dataForSEOService.getCompetitorRankings(keyword, location)
    res.json({
      keyword,
      location: location || 'United States',
      competitorCount: competitors.length,
      competitors: competitors.slice(0, 15), // Top 15 competitors
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

export default router
