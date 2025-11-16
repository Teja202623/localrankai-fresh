import { Router, type Request, type Response } from 'express'
import { CompetitorRankingService } from '../services/competitorRanking.service.js'

const router = Router()

/**
 * GET /api/competitor-rankings/prospect/:prospectId
 * Get all competitors for a prospect
 */
router.get('/prospect/:prospectId', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const competitors = await CompetitorRankingService.getCompetitorsByProspect(prospectId)
    res.json(competitors)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/competitor-rankings/:id
 * Get a single competitor ranking
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const competitor = await CompetitorRankingService.getCompetitorRankingById(id)
    if (!competitor) {
      return res.status(404).json({ error: 'CompetitorRanking not found' })
    }
    res.json(competitor)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/competitor-rankings
 * Create a new competitor ranking entry
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { prospectId, competitorName, competitorUrl } = req.body

    if (!prospectId || !competitorName || !competitorUrl) {
      return res.status(400).json({
        error: 'prospectId, competitorName, and competitorUrl are required',
      })
    }

    const competitor = await CompetitorRankingService.createCompetitorRanking({
      prospectId,
      competitorName,
      competitorUrl,
    })

    res.status(201).json(competitor)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * PUT /api/competitor-rankings/:id
 * Update a competitor ranking
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const {
      competitorName,
      competitorUrl,
      keywordComparison,
      winningKeywords,
      losingKeywords,
      avgRankDiff,
      commonKeywords,
    } = req.body

    const competitor = await CompetitorRankingService.updateCompetitorRanking(id, {
      competitorName,
      competitorUrl,
      keywordComparison,
      winningKeywords,
      losingKeywords,
      avgRankDiff,
      commonKeywords,
    })

    res.json(competitor)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * DELETE /api/competitor-rankings/:id
 * Delete a competitor ranking
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const deleted = await CompetitorRankingService.deleteCompetitorRanking(id)
    res.json(deleted)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * GET /api/competitor-rankings/prospect/:prospectId/summary
 * Get competitor advantage summary
 */
router.get('/prospect/:prospectId/summary', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const summary = await CompetitorRankingService.getCompetitorSummary(prospectId)
    res.json(summary)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/competitor-rankings/prospect/:prospectId/top
 * Get top competitors
 */
router.get('/prospect/:prospectId/top', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5
    const competitors = await CompetitorRankingService.getTopCompetitors(prospectId, limit)
    res.json(competitors)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * PATCH /api/competitor-rankings/:id/keyword-comparison
 * Update keyword comparison
 */
router.patch('/:id/keyword-comparison', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { comparison } = req.body

    if (!Array.isArray(comparison)) {
      return res.status(400).json({ error: 'comparison must be an array' })
    }

    const competitor = await CompetitorRankingService.updateKeywordComparison(id, comparison)
    res.json(competitor)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * GET /api/competitor-rankings/:id/opportunities
 * Get opportunity keywords (where we're close but losing)
 */
router.get('/:id/opportunities', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const maxDiff = req.query.maxDiff ? parseInt(req.query.maxDiff as string) : 5
    const opportunities = await CompetitorRankingService.getOpportunityKeywords(id, maxDiff)
    res.json(opportunities)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/competitor-rankings/:id/threats
 * Get threat keywords (competitor close to ranking well)
 */
router.get('/:id/threats', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const threshold = req.query.threshold ? parseInt(req.query.threshold as string) : 10
    const threats = await CompetitorRankingService.getThreatKeywords(id, threshold)
    res.json(threats)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

export default router
