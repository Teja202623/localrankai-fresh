import { dataForSEOService } from './dataforseo.service.js'
import { KeywordService } from './keyword.service.js'
import { RankingHistoryService } from './rankingHistory.service.js'
import { CompetitorRankingService } from './competitorRanking.service.js'
import { prisma } from '../lib/prisma.js'

/**
 * RankingTracker service
 * Orchestrates fetching rankings from DataForSEO and updating the database
 */

export interface RankingUpdateResult {
  prospectId: string
  keywordsTracked: number
  keywordsUpdated: number
  rankingSnapshot: any
  errors: string[]
}

export class RankingTrackerService {
  /**
   * Update all rankings for a prospect
   * Fetches data from DataForSEO and updates the database
   */
  static async updateProspectRankings(prospectId: string, websiteUrl?: string): Promise<RankingUpdateResult> {
    const errors: string[] = []
    let keywordsUpdated = 0

    try {
      // Get prospect with keywords
      const prospect = await prisma.prospect.findUnique({
        where: { id: prospectId },
        include: {
          keywords: true,
          company: true,
        },
      })

      if (!prospect) {
        throw new Error(`Prospect ${prospectId} not found`)
      }

      if (prospect.keywords.length === 0) {
        return {
          prospectId,
          keywordsTracked: 0,
          keywordsUpdated: 0,
          rankingSnapshot: null,
          errors: ['No keywords tracked for this prospect'],
        }
      }

      // Get DataForSEO results for all keywords
      const keywords = prospect.keywords.map((k) => k.keyword)
      const location = prospect.primarySuburb || undefined

      try {
        const serpResults = await dataForSEOService.getMultipleKeywordsSerp(keywords, location)

        // Update rankings for each keyword
        const targetUrl = websiteUrl || prospect.website || ''

        for (const [keyword, serpData] of serpResults) {
          try {
            const ranking = dataForSEOService.findRankingPosition(serpData, targetUrl)

            if (ranking) {
              // Update keyword with new ranking
              const keywordRecord = prospect.keywords.find((k) => k.keyword === keyword.toLowerCase())
              if (keywordRecord) {
                await KeywordService.updateKeyword(keywordRecord.id, {
                  currentRank: ranking.rank,
                  currentUrl: ranking.url,
                  lastChecked: new Date(),
                })
                keywordsUpdated++
              }
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error'
            errors.push(`Failed to update ranking for "${keyword}": ${message}`)
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        errors.push(`DataForSEO API call failed: ${message}`)
      }

      // Create ranking snapshot
      const rankingSnapshot = await RankingHistoryService.createSnapshot(prospectId)

      return {
        prospectId,
        keywordsTracked: prospect.keywords.length,
        keywordsUpdated,
        rankingSnapshot,
        errors,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to update prospect rankings: ${message}`)
    }
  }

  /**
   * Update competitor rankings for a prospect
   * Analyzes SERP results to find competitor positions
   */
  static async updateCompetitorRankings(prospectId: string): Promise<RankingUpdateResult> {
    const errors: string[] = []
    let keywordsUpdated = 0

    try {
      const prospect = await prisma.prospect.findUnique({
        where: { id: prospectId },
        include: {
          keywords: true,
          competitorRankings: true,
        },
      })

      if (!prospect) {
        throw new Error(`Prospect ${prospectId} not found`)
      }

      if (prospect.competitorRankings.length === 0) {
        return {
          prospectId,
          keywordsTracked: prospect.keywords.length,
          keywordsUpdated: 0,
          rankingSnapshot: null,
          errors: ['No competitors configured'],
        }
      }

      // For each keyword, get competitor rankings
      const keywords = prospect.keywords.map((k) => k.keyword)
      const location = prospect.primarySuburb || undefined

      const serpResults = await dataForSEOService.getMultipleKeywordsSerp(keywords, location)

      // Update competitor rankings
      for (const competitor of prospect.competitorRankings) {
        try {
          // Extract domain from competitor URL
          const competitorDomain = new URL(competitor.competitorUrl).hostname || competitor.competitorUrl

          const comparison = []

          // For each keyword, find competitor rank
          for (const [keyword, serpData] of serpResults) {
            const competitorRanking = dataForSEOService.findRankingPosition(serpData, competitor.competitorUrl)
            const ourKeyword = prospect.keywords.find((k) => k.keyword === keyword.toLowerCase())

            if (competitorRanking && ourKeyword) {
              const rankDiff = (ourKeyword.currentRank || 101) - competitorRanking.rank

              comparison.push({
                keyword,
                ourRank: ourKeyword.currentRank,
                theirRank: competitorRanking.rank,
                rankDiff,
              })
            }
          }

          // Update competitor with comparison data
          if (comparison.length > 0) {
            await CompetitorRankingService.updateKeywordComparison(competitor.id, comparison)
            keywordsUpdated += comparison.length
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown error'
          errors.push(`Failed to update competitor "${competitor.competitorName}": ${message}`)
        }
      }

      return {
        prospectId,
        keywordsTracked: prospect.keywords.length,
        keywordsUpdated,
        rankingSnapshot: null,
        errors,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to update competitor rankings: ${message}`)
    }
  }

  /**
   * Batch update rankings for multiple prospects
   */
  static async batchUpdateProspectRankings(prospectIds: string[]): Promise<RankingUpdateResult[]> {
    const results: RankingUpdateResult[] = []

    for (const prospectId of prospectIds) {
      try {
        const result = await this.updateProspectRankings(prospectId)
        results.push(result)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        results.push({
          prospectId,
          keywordsTracked: 0,
          keywordsUpdated: 0,
          rankingSnapshot: null,
          errors: [message],
        })
      }
    }

    return results
  }

  /**
   * Get detailed ranking report for a prospect
   */
  static async generateRankingReport(prospectId: string): Promise<{
    prospect: any
    keywords: any[]
    summary: any
    competitors: any[]
    trend: any
  }> {
    const prospect = await prisma.prospect.findUnique({
      where: { id: prospectId },
      include: {
        keywords: true,
        competitorRankings: {
          include: {
            prospect: false,
          },
        },
      },
    })

    if (!prospect) {
      throw new Error(`Prospect ${prospectId} not found`)
    }

    const summary = await KeywordService.getProspectKeywordMetrics(prospectId)
    const trend = await RankingTrackerService.calculateRankingTrend(prospectId)

    return {
      prospect,
      keywords: prospect.keywords,
      summary,
      competitors: prospect.competitorRankings,
      trend,
    }
  }

  /**
   * Calculate ranking trend over time
   */
  static async calculateRankingTrend(prospectId: string): Promise<{
    days7: any
    days30: any
    days90: any
  }> {
    const days7 = await RankingTrackerService.calculateTrendForPeriod(prospectId, 7)
    const days30 = await RankingTrackerService.calculateTrendForPeriod(prospectId, 30)
    const days90 = await RankingTrackerService.calculateTrendForPeriod(prospectId, 90)

    return { days7, days30, days90 }
  }

  /**
   * Helper: Calculate trend for specific number of days
   */
  private static async calculateTrendForPeriod(prospectId: string, days: number): Promise<any> {
    try {
      return await RankingHistoryService.calculateTrend(prospectId, days)
    } catch {
      return null
    }
  }

  /**
   * Identify ranking opportunities (keywords close to breaking top 10)
   */
  static async findRankingOpportunities(prospectId: string): Promise<any[]> {
    const keywords = await KeywordService.getKeywordsByProspect(prospectId)

    return keywords
      .filter((k) => k.currentRank && k.currentRank > 10 && k.currentRank <= 20)
      .sort((a, b) => (a.currentRank || 0) - (b.currentRank || 0))
  }

  /**
   * Identify ranking threats (dropping positions)
   */
  static async findRankingThreats(prospectId: string, days: number = 7): Promise<any[]> {
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000)

    const history = await RankingTrackerService.getRankingChangesByKeyword(prospectId, startDate, endDate)

    return history.filter((item: any) => item.rankChange > 0).sort((a: any, b: any) => b.rankChange - a.rankChange)
  }

  /**
   * Helper: Get ranking changes by keyword
   */
  private static async getRankingChangesByKeyword(
    prospectId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    const keywords = await KeywordService.getKeywordsByProspect(prospectId)
    const history = await RankingTrackerService.getHistoryForPeriod(prospectId, startDate, endDate)

    // Calculate average rank at start and end
    const changes = keywords.map((keyword) => {
      // Note: This is simplified - would need to parse rankHistory JSON in production
      return {
        keyword: keyword.keyword,
        currentRank: keyword.currentRank,
        rankChange: 0,
      }
    })

    return changes
  }

  /**
   * Helper: Get ranking history for period
   */
  private static async getHistoryForPeriod(prospectId: string, startDate: Date, endDate: Date): Promise<any[]> {
    try {
      return await RankingTrackerService.getHistoryForDateRange(prospectId, startDate, endDate)
    } catch {
      return []
    }
  }

  /**
   * Helper: Get date range history
   */
  private static async getHistoryForDateRange(
    prospectId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    const history = await prisma.rankingHistory.findMany({
      where: {
        prospectId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    })

    return history
  }
}
