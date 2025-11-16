import { prisma } from '../lib/prisma.js'
import { RankingHistory } from '../generated/prisma/client.js'
import { KeywordService } from './keyword.service.js'

export interface RankingHistoryCreateInput {
  prospectId: string
  totalKeywords: number
}

export class RankingHistoryService {
  /**
   * Create a ranking snapshot for a prospect
   */
  static async createSnapshot(prospectId: string): Promise<RankingHistory> {
    // Verify prospect exists
    const prospect = await prisma.prospect.findUnique({
      where: { id: prospectId },
    })
    if (!prospect) {
      throw new Error(`Prospect with ID ${prospectId} not found`)
    }

    // Get current metrics
    const metrics = await KeywordService.getProspectKeywordMetrics(prospectId)

    return prisma.rankingHistory.create({
      data: {
        prospectId,
        date: new Date(),
        totalKeywords: metrics.totalKeywords,
        top10Count: metrics.top10,
        top20Count: metrics.top20,
        top50Count: metrics.top50,
        top100Count: metrics.top100,
        avgRank: metrics.avgRank,
      },
    })
  }

  /**
   * Get all ranking history for a prospect
   */
  static async getHistoryByProspect(prospectId: string): Promise<RankingHistory[]> {
    return prisma.rankingHistory.findMany({
      where: { prospectId },
      orderBy: { date: 'desc' },
    })
  }

  /**
   * Get latest ranking snapshot
   */
  static async getLatestSnapshot(prospectId: string): Promise<RankingHistory | null> {
    return prisma.rankingHistory.findFirst({
      where: { prospectId },
      orderBy: { date: 'desc' },
    })
  }

  /**
   * Get ranking history for a date range
   */
  static async getHistoryDateRange(
    prospectId: string,
    startDate: Date,
    endDate: Date
  ): Promise<RankingHistory[]> {
    return prisma.rankingHistory.findMany({
      where: {
        prospectId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    })
  }

  /**
   * Calculate ranking trend (improvement/decline)
   */
  static async calculateTrend(
    prospectId: string,
    days: number = 30
  ): Promise<{
    startTop10: number
    endTop10: number
    top10Change: number
    startAvgRank: number | null
    endAvgRank: number | null
    avgRankChange: number | null
    trend: 'improving' | 'declining' | 'stable' | 'no_data'
  }> {
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000)

    const history = await this.getHistoryDateRange(prospectId, startDate, endDate)

    if (history.length === 0) {
      return {
        startTop10: 0,
        endTop10: 0,
        top10Change: 0,
        startAvgRank: null,
        endAvgRank: null,
        avgRankChange: null,
        trend: 'no_data',
      }
    }

    const firstRecord = history[0]
    const lastRecord = history[history.length - 1]

    const top10Change = lastRecord.top10Count - firstRecord.top10Count
    const avgRankChange =
      lastRecord.avgRank && firstRecord.avgRank
        ? firstRecord.avgRank - lastRecord.avgRank // Negative is good (lower rank = better)
        : null

    let trend: 'improving' | 'declining' | 'stable' | 'no_data' = 'stable'
    if (avgRankChange && avgRankChange > 0) trend = 'improving'
    else if (avgRankChange && avgRankChange < -1) trend = 'declining'

    return {
      startTop10: firstRecord.top10Count,
      endTop10: lastRecord.top10Count,
      top10Change,
      startAvgRank: firstRecord.avgRank,
      endAvgRank: lastRecord.avgRank,
      avgRankChange,
      trend,
    }
  }

  /**
   * Delete old ranking history (cleanup)
   */
  static async deleteOldSnapshots(prospectId: string, keepDays: number = 90): Promise<number> {
    const cutoffDate = new Date(Date.now() - keepDays * 24 * 60 * 60 * 1000)

    const result = await prisma.rankingHistory.deleteMany({
      where: {
        prospectId,
        date: { lt: cutoffDate },
      },
    })

    return result.count
  }

  /**
   * Get ranking summary for dashboard
   */
  static async getProspectRankingSummary(prospectId: string): Promise<{
    latestSnapshot: RankingHistory | null
    trend: {
      startTop10: number
      endTop10: number
      top10Change: number
      startAvgRank: number | null
      endAvgRank: number | null
      avgRankChange: number | null
      trend: 'improving' | 'declining' | 'stable' | 'no_data'
    }
    weeklyChange: number
  }> {
    const latestSnapshot = await this.getLatestSnapshot(prospectId)
    const trend = await RankingHistoryService.calculateTrend(prospectId, 30)

    // Get weekly change
    const weekAgoDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const weekAgoSnapshot = await prisma.rankingHistory.findFirst({
      where: {
        prospectId,
        date: { lte: weekAgoDate },
      },
      orderBy: { date: 'desc' },
    })

    const weeklyChange = weekAgoSnapshot
      ? (latestSnapshot?.top10Count || 0) - (weekAgoSnapshot?.top10Count || 0)
      : 0

    return {
      latestSnapshot,
      trend,
      weeklyChange,
    }
  }
}
