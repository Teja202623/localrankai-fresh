import { prisma } from '../lib/prisma.js'
import { CompetitorRanking } from '../generated/prisma/client.js'

export interface CompetitorRankingCreateInput {
  prospectId: string
  competitorName: string
  competitorUrl: string
}

export interface CompetitorRankingUpdateInput {
  competitorName?: string
  competitorUrl?: string
  keywordComparison?: string
  winningKeywords?: string
  losingKeywords?: string
  avgRankDiff?: number
  commonKeywords?: number
}

export interface KeywordComparisonData {
  keyword: string
  ourRank: number | null
  theirRank: number | null
  rankDiff: number
}

export class CompetitorRankingService {
  /**
   * Create a competitor ranking entry
   */
  static async createCompetitorRanking(
    data: CompetitorRankingCreateInput
  ): Promise<CompetitorRanking> {
    // Validate prospect exists
    const prospect = await prisma.prospect.findUnique({
      where: { id: data.prospectId },
    })
    if (!prospect) {
      throw new Error(`Prospect with ID ${data.prospectId} not found`)
    }

    // Check for duplicates
    const existing = await prisma.competitorRanking.findFirst({
      where: {
        prospectId: data.prospectId,
        competitorUrl: data.competitorUrl,
      },
    })
    if (existing) {
      throw new Error(`Competitor ${data.competitorName} already tracked for this prospect`)
    }

    return prisma.competitorRanking.create({
      data: {
        prospectId: data.prospectId,
        competitorName: data.competitorName,
        competitorUrl: data.competitorUrl,
      },
    })
  }

  /**
   * Get all competitors for a prospect
   */
  static async getCompetitorsByProspect(prospectId: string): Promise<CompetitorRanking[]> {
    return prisma.competitorRanking.findMany({
      where: { prospectId },
      orderBy: { competitorName: 'asc' },
    })
  }

  /**
   * Get a single competitor ranking
   */
  static async getCompetitorRankingById(id: string): Promise<CompetitorRanking | null> {
    return prisma.competitorRanking.findUnique({
      where: { id },
    })
  }

  /**
   * Update competitor ranking data
   */
  static async updateCompetitorRanking(
    id: string,
    data: CompetitorRankingUpdateInput
  ): Promise<CompetitorRanking> {
    const competitor = await prisma.competitorRanking.findUnique({
      where: { id },
    })
    if (!competitor) {
      throw new Error(`CompetitorRanking with ID ${id} not found`)
    }

    return prisma.competitorRanking.update({
      where: { id },
      data: {
        competitorName: data.competitorName,
        competitorUrl: data.competitorUrl,
        keywordComparison: data.keywordComparison,
        winningKeywords: data.winningKeywords,
        losingKeywords: data.losingKeywords,
        avgRankDiff: data.avgRankDiff,
        commonKeywords: data.commonKeywords,
        lastAnalyzed: new Date(),
      },
    })
  }

  /**
   * Update keyword comparison data
   */
  static async updateKeywordComparison(
    competitorRankingId: string,
    comparison: KeywordComparisonData[]
  ): Promise<CompetitorRanking> {
    const competitor = await this.getCompetitorRankingById(competitorRankingId)
    if (!competitor) {
      throw new Error(`CompetitorRanking with ID ${competitorRankingId} not found`)
    }

    // Calculate winning and losing keywords
    const winning = comparison
      .filter((c) => c.rankDiff > 0)
      .map((c) => c.keyword)
    const losing = comparison
      .filter((c) => c.rankDiff < 0)
      .map((c) => c.keyword)

    // Calculate average rank difference
    const avgRankDiff = comparison.length > 0
      ? comparison.reduce((sum, c) => sum + c.rankDiff, 0) / comparison.length
      : 0

    return this.updateCompetitorRanking(competitorRankingId, {
      keywordComparison: JSON.stringify(comparison),
      winningKeywords: JSON.stringify(winning),
      losingKeywords: JSON.stringify(losing),
      avgRankDiff,
      commonKeywords: comparison.length,
    })
  }

  /**
   * Delete a competitor ranking
   */
  static async deleteCompetitorRanking(id: string): Promise<CompetitorRanking> {
    const competitor = await prisma.competitorRanking.findUnique({
      where: { id },
    })
    if (!competitor) {
      throw new Error(`CompetitorRanking with ID ${id} not found`)
    }

    return prisma.competitorRanking.delete({
      where: { id },
    })
  }

  /**
   * Get top competitors by overall advantage
   */
  static async getTopCompetitors(
    prospectId: string,
    limit: number = 5
  ): Promise<CompetitorRanking[]> {
    const competitors = await this.getCompetitorsByProspect(prospectId)

    return competitors
      .sort((a, b) => (b.avgRankDiff || 0) - (a.avgRankDiff || 0))
      .slice(0, limit)
  }

  /**
   * Get competitor advantage/disadvantage summary
   */
  static async getCompetitorSummary(prospectId: string): Promise<{
    topCompetitor: CompetitorRanking | null
    averageCompetitorAdvantage: number
    winningAgainst: number
    losingAgainst: number
    totalCompetitors: number
  }> {
    const competitors = await this.getCompetitorsByProspect(prospectId)

    if (competitors.length === 0) {
      return {
        topCompetitor: null,
        averageCompetitorAdvantage: 0,
        winningAgainst: 0,
        losingAgainst: 0,
        totalCompetitors: 0,
      }
    }

    const topCompetitor = competitors.reduce((top, curr) => {
      return (curr.avgRankDiff || 0) > (top.avgRankDiff || 0) ? curr : top
    })

    const avgAdvantage =
      competitors.reduce((sum, c) => sum + (c.avgRankDiff || 0), 0) / competitors.length

    const winningAgainst = competitors.filter((c) => (c.avgRankDiff || 0) > 0).length
    const losingAgainst = competitors.filter((c) => (c.avgRankDiff || 0) < 0).length

    return {
      topCompetitor,
      averageCompetitorAdvantage: avgAdvantage,
      winningAgainst,
      losingAgainst,
      totalCompetitors: competitors.length,
    }
  }

  /**
   * Identify opportunities (keywords where we're close but losing)
   */
  static async getOpportunityKeywords(
    competitorRankingId: string,
    maxRankDifference: number = 5
  ): Promise<KeywordComparisonData[]> {
    const competitor = await this.getCompetitorRankingById(competitorRankingId)
    if (!competitor || !competitor.keywordComparison) {
      return []
    }

    try {
      const comparison = JSON.parse(competitor.keywordComparison) as KeywordComparisonData[]
      return comparison.filter((c) => c.rankDiff < 0 && Math.abs(c.rankDiff) <= maxRankDifference)
    } catch {
      return []
    }
  }

  /**
   * Get threat keywords (where competitor is close to ranking well)
   */
  static async getThreatKeywords(
    competitorRankingId: string,
    thresholdRank: number = 10
  ): Promise<KeywordComparisonData[]> {
    const competitor = await this.getCompetitorRankingById(competitorRankingId)
    if (!competitor || !competitor.keywordComparison) {
      return []
    }

    try {
      const comparison = JSON.parse(competitor.keywordComparison) as KeywordComparisonData[]
      return comparison.filter((c) => c.theirRank && c.theirRank <= thresholdRank)
    } catch {
      return []
    }
  }
}
