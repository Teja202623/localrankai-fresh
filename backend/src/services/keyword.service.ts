import { prisma } from '../lib/prisma.js'
import { Keyword } from '../generated/prisma/client.js'

export interface KeywordCreateInput {
  prospectId: string
  keyword: string
  searchVolume?: number
  difficulty?: number
  intent?: string
  currentRank?: number
  currentUrl?: string
  trafficsEstimate?: number
}

export interface KeywordUpdateInput {
  keyword?: string
  searchVolume?: number
  difficulty?: number
  intent?: string
  currentRank?: number
  currentUrl?: string
  trafficsEstimate?: number
  lastChecked?: Date
}

export class KeywordService {
  /**
   * Get all keywords for a prospect
   */
  static async getKeywordsByProspect(prospectId: string): Promise<Keyword[]> {
    return prisma.keyword.findMany({
      where: { prospectId },
      orderBy: { currentRank: { sort: 'asc', nulls: 'last' } },
    })
  }

  /**
   * Get a single keyword by ID
   */
  static async getKeywordById(id: string): Promise<Keyword | null> {
    return prisma.keyword.findUnique({
      where: { id },
    })
  }

  /**
   * Create a new keyword
   */
  static async createKeyword(data: KeywordCreateInput): Promise<Keyword> {
    // Validate prospect exists
    const prospect = await prisma.prospect.findUnique({
      where: { id: data.prospectId },
    })
    if (!prospect) {
      throw new Error(`Prospect with ID ${data.prospectId} not found`)
    }

    // Check for duplicates (prospect can't track same keyword twice)
    const existing = await prisma.keyword.findFirst({
      where: {
        prospectId: data.prospectId,
        keyword: data.keyword.toLowerCase(),
      },
    })
    if (existing) {
      throw new Error(`Keyword "${data.keyword}" already tracked for this prospect`)
    }

    return prisma.keyword.create({
      data: {
        prospectId: data.prospectId,
        keyword: data.keyword.toLowerCase(),
        searchVolume: data.searchVolume,
        difficulty: data.difficulty,
        intent: data.intent,
        currentRank: data.currentRank,
        currentUrl: data.currentUrl,
        trafficsEstimate: data.trafficsEstimate,
      },
    })
  }

  /**
   * Update a keyword
   */
  static async updateKeyword(id: string, data: KeywordUpdateInput): Promise<Keyword> {
    const keyword = await prisma.keyword.findUnique({
      where: { id },
    })
    if (!keyword) {
      throw new Error(`Keyword with ID ${id} not found`)
    }

    return prisma.keyword.update({
      where: { id },
      data: {
        keyword: data.keyword ? data.keyword.toLowerCase() : undefined,
        searchVolume: data.searchVolume,
        difficulty: data.difficulty,
        intent: data.intent,
        currentRank: data.currentRank,
        currentUrl: data.currentUrl,
        trafficsEstimate: data.trafficsEstimate,
        lastChecked: data.lastChecked || new Date(),
      },
    })
  }

  /**
   * Delete a keyword
   */
  static async deleteKeyword(id: string): Promise<Keyword> {
    const keyword = await prisma.keyword.findUnique({
      where: { id },
    })
    if (!keyword) {
      throw new Error(`Keyword with ID ${id} not found`)
    }

    return prisma.keyword.delete({
      where: { id },
    })
  }

  /**
   * Bulk update rankings for keywords (from DataForSEO)
   */
  static async updateKeywordRankings(
    prospectId: string,
    rankings: Array<{ keyword: string; rank: number; url: string }>
  ): Promise<number> {
    let updatedCount = 0

    for (const ranking of rankings) {
      const keyword = await prisma.keyword.findFirst({
        where: {
          prospectId,
          keyword: ranking.keyword.toLowerCase(),
        },
      })

      if (keyword) {
        await this.updateKeyword(keyword.id, {
          currentRank: ranking.rank,
          currentUrl: ranking.url,
          lastChecked: new Date(),
        })
        updatedCount++
      }
    }

    return updatedCount
  }

  /**
   * Get keywords in top positions
   */
  static async getTopRankingKeywords(
    prospectId: string,
    topN: number = 10
  ): Promise<Keyword[]> {
    return prisma.keyword.findMany({
      where: {
        prospectId,
        currentRank: { lte: topN },
      },
      orderBy: { currentRank: 'asc' },
    })
  }

  /**
   * Get total tracking metrics for a prospect
   */
  static async getProspectKeywordMetrics(prospectId: string): Promise<{
    totalKeywords: number
    top10: number
    top20: number
    top50: number
    top100: number
    avgRank: number | null
  }> {
    const keywords = await prisma.keyword.findMany({
      where: { prospectId },
      select: { currentRank: true },
    })

    const totalKeywords = keywords.length
    const top10 = keywords.filter((k) => k.currentRank && k.currentRank <= 10).length
    const top20 = keywords.filter((k) => k.currentRank && k.currentRank <= 20).length
    const top50 = keywords.filter((k) => k.currentRank && k.currentRank <= 50).length
    const top100 = keywords.filter((k) => k.currentRank && k.currentRank <= 100).length

    const rankedKeywords = keywords.filter((k) => k.currentRank)
    const avgRank =
      rankedKeywords.length > 0
        ? rankedKeywords.reduce((sum, k) => sum + (k.currentRank || 0), 0) /
          rankedKeywords.length
        : null

    return { totalKeywords, top10, top20, top50, top100, avgRank }
  }
}
