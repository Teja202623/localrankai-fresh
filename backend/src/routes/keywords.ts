import { Router, type Request, type Response } from 'express'
import { KeywordService } from '../services/keyword.service.js'

const router = Router()

/**
 * GET /api/keywords/prospect/:prospectId
 * Get all keywords for a prospect
 */
router.get('/prospect/:prospectId', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const keywords = await KeywordService.getKeywordsByProspect(prospectId)
    res.json(keywords)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/keywords/:id
 * Get a single keyword
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const keyword = await KeywordService.getKeywordById(id)
    if (!keyword) {
      return res.status(404).json({ error: 'Keyword not found' })
    }
    res.json(keyword)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/keywords
 * Create a new keyword
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { prospectId, keyword, searchVolume, difficulty, intent, currentRank, currentUrl, trafficsEstimate } = req.body

    if (!prospectId || !keyword) {
      return res.status(400).json({ error: 'prospectId and keyword are required' })
    }

    const newKeyword = await KeywordService.createKeyword({
      prospectId,
      keyword,
      searchVolume,
      difficulty,
      intent,
      currentRank,
      currentUrl,
      trafficsEstimate,
    })

    res.status(201).json(newKeyword)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * PUT /api/keywords/:id
 * Update a keyword
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { keyword, searchVolume, difficulty, intent, currentRank, currentUrl, trafficsEstimate, lastChecked } = req.body

    const updated = await KeywordService.updateKeyword(id, {
      keyword,
      searchVolume,
      difficulty,
      intent,
      currentRank,
      currentUrl,
      trafficsEstimate,
      lastChecked: lastChecked ? new Date(lastChecked) : undefined,
    })

    res.json(updated)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * DELETE /api/keywords/:id
 * Delete a keyword
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const deleted = await KeywordService.deleteKeyword(id)
    res.json(deleted)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = message.includes('not found') ? 404 : 400
    res.status(statusCode).json({ error: message })
  }
})

/**
 * GET /api/keywords/prospect/:prospectId/metrics
 * Get keyword metrics for a prospect
 */
router.get('/prospect/:prospectId/metrics', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const metrics = await KeywordService.getProspectKeywordMetrics(prospectId)
    res.json(metrics)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/keywords/prospect/:prospectId/top
 * Get top ranking keywords
 */
router.get('/prospect/:prospectId/top', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const topN = req.query.topN ? parseInt(req.query.topN as string) : 10
    const keywords = await KeywordService.getTopRankingKeywords(prospectId, topN)
    res.json(keywords)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * PATCH /api/keywords/prospect/:prospectId/bulk-update
 * Bulk update rankings from DataForSEO
 */
router.patch('/prospect/:prospectId/bulk-update', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const { rankings } = req.body

    if (!Array.isArray(rankings)) {
      return res.status(400).json({ error: 'rankings must be an array' })
    }

    const updated = await KeywordService.updateKeywordRankings(prospectId, rankings)
    res.json({ updated, message: `Updated ${updated} keyword rankings` })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

export default router
