import { Router, type Request, type Response } from 'express'
import { RankingHistoryService } from '../services/rankingHistory.service.js'

const router = Router()

/**
 * GET /api/rankings/prospect/:prospectId/history
 * Get ranking history for a prospect
 */
router.get('/prospect/:prospectId/history', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const history = await RankingHistoryService.getHistoryByProspect(prospectId)
    res.json(history)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/rankings/prospect/:prospectId/latest
 * Get latest ranking snapshot
 */
router.get('/prospect/:prospectId/latest', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const snapshot = await RankingHistoryService.getLatestSnapshot(prospectId)
    if (!snapshot) {
      return res.status(404).json({ error: 'No ranking history found' })
    }
    res.json(snapshot)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/rankings/prospect/:prospectId/trend
 * Calculate ranking trend
 */
router.get('/prospect/:prospectId/trend', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const days = req.query.days ? parseInt(req.query.days as string) : 30
    const trend = await RankingHistoryService.calculateTrend(prospectId, days)
    res.json(trend)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/rankings/prospect/:prospectId/summary
 * Get complete ranking summary for dashboard
 */
router.get('/prospect/:prospectId/summary', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const summary = await RankingHistoryService.getProspectRankingSummary(prospectId)
    res.json(summary)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/rankings/prospect/:prospectId/history-range
 * Get ranking history for date range
 */
router.get('/prospect/:prospectId/history-range', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const { startDate, endDate } = req.query

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate query params are required' })
    }

    const history = await RankingHistoryService.getHistoryDateRange(
      prospectId,
      new Date(startDate as string),
      new Date(endDate as string)
    )
    res.json(history)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/rankings/prospect/:prospectId/snapshot
 * Create a new ranking snapshot
 */
router.post('/prospect/:prospectId/snapshot', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const snapshot = await RankingHistoryService.createSnapshot(prospectId)
    res.status(201).json(snapshot)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

/**
 * DELETE /api/rankings/prospect/:prospectId/old-snapshots
 * Delete old ranking snapshots (cleanup)
 */
router.delete('/prospect/:prospectId/old-snapshots', async (req: Request, res: Response) => {
  try {
    const { prospectId } = req.params
    const keepDays = req.query.keepDays ? parseInt(req.query.keepDays as string) : 90
    const deleted = await RankingHistoryService.deleteOldSnapshots(prospectId, keepDays)
    res.json({ deleted, message: `Deleted ${deleted} old snapshots` })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

export default router
