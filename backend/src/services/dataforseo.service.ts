import axios, { AxiosInstance } from 'axios'

/**
 * DataForSEO API client service
 * Handles all communication with DataForSEO API for ranking data
 */

export interface DataForSEOKeywordData {
  keyword: string
  rank_absolute: number
  rank_group: number
  position: number
  url: string
  title: string
  description?: string
  type?: string
}

export interface DataForSEORankingResult {
  keyword: string
  rank: number
  url: string
  title?: string
}

export interface DataForSEOTask {
  id: string
  status_code: number
  status_message: string
  data?: DataForSEOKeywordData[]
}

export interface DataForSEOResponse {
  version: string
  status_code: number
  status_message: string
  time: string
  cost: number
  tasks_count: number
  tasks_error_count: number
  tasks: DataForSEOTask[]
}

export class DataForSEOService {
  private client: AxiosInstance
  private login: string
  private password: string
  private baseURL = 'https://api.dataforseo.com/v3'

  constructor() {
    this.login = process.env.DATAFORSEO_LOGIN || ''
    this.password = process.env.DATAFORSEO_PASSWORD || ''

    if (!this.login || !this.password) {
      console.warn('DataForSEO credentials not configured in environment variables')
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      auth: {
        username: this.login,
        password: this.password,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  /**
   * Check if DataForSEO is configured
   */
  isConfigured(): boolean {
    return !!(this.login && this.password)
  }

  /**
   * Get Google SERP data for a keyword
   */
  async getGoogleSerp(keyword: string, location?: string): Promise<DataForSEOKeywordData[]> {
    try {
      if (!this.isConfigured()) {
        throw new Error('DataForSEO not configured')
      }

      const payload = {
        api_path: '/google/search/live/advanced',
        data: [
          {
            keyword: keyword,
            location_name: location || 'United States',
            language_name: 'English',
            depth: 100, // Get top 100 results
          },
        ],
      }

      const response = await this.client.post<DataForSEOResponse>(
        '/google/search/live/advanced',
        payload
      )

      if (response.data.status_code !== 20000) {
        throw new Error(
          `DataForSEO API error: ${response.data.status_message} (code: ${response.data.status_code})`
        )
      }

      if (!response.data.tasks || response.data.tasks.length === 0) {
        return []
      }

      const task = response.data.tasks[0]
      if (task.status_code !== 20000 || !task.data) {
        return []
      }

      return task.data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`DataForSEO SERP fetch failed: ${message}`)
    }
  }

  /**
   * Get multiple keywords SERP data at once
   */
  async getMultipleKeywordsSerp(keywords: string[], location?: string): Promise<Map<string, DataForSEOKeywordData[]>> {
    try {
      if (!this.isConfigured()) {
        throw new Error('DataForSEO not configured')
      }

      const payload = {
        data: keywords.map((keyword) => ({
          keyword,
          location_name: location || 'United States',
          language_name: 'English',
          depth: 100,
        })),
      }

      const response = await this.client.post<DataForSEOResponse>(
        '/google/search/live/advanced',
        payload
      )

      if (response.data.status_code !== 20000) {
        throw new Error(
          `DataForSEO API error: ${response.data.status_message} (code: ${response.data.status_code})`
        )
      }

      const results = new Map<string, DataForSEOKeywordData[]>()

      if (response.data.tasks) {
        response.data.tasks.forEach((task) => {
          if (task.status_code === 20000 && task.data) {
            // Extract keyword from the task (need to find matching keyword)
            const keyword = keywords[response.data.tasks.indexOf(task)]
            if (keyword) {
              results.set(keyword, task.data)
            }
          }
        })
      }

      return results
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`DataForSEO multi-keyword fetch failed: ${message}`)
    }
  }

  /**
   * Parse SERP results to find our ranking position
   */
  findRankingPosition(
    serpData: DataForSEOKeywordData[],
    targetUrl: string
  ): DataForSEORankingResult | null {
    for (const item of serpData) {
      // Match domain or full URL
      if (this.urlMatches(item.url, targetUrl)) {
        return {
          keyword: item.keyword,
          rank: item.rank_absolute || item.position || 101,
          url: item.url,
          title: item.title,
        }
      }
    }
    return null
  }

  /**
   * Find all rankings for a domain in SERP results
   */
  findAllRankingsForDomain(
    serpData: DataForSEOKeywordData[],
    domain: string
  ): DataForSEORankingResult[] {
    const results: DataForSEORankingResult[] = []

    for (const item of serpData) {
      if (this.domainMatches(item.url, domain)) {
        results.push({
          keyword: item.keyword,
          rank: item.rank_absolute || item.position || 101,
          url: item.url,
          title: item.title,
        })
      }
    }

    return results
  }

  /**
   * Get local pack results (if available)
   */
  getLocalPackResults(serpData: DataForSEOKeywordData[]): DataForSEOKeywordData[] {
    return serpData.filter((item) => item.type === 'local' || item.type?.includes('local'))
  }

  /**
   * Helper: Check if URL matches target
   */
  private urlMatches(itemUrl: string, targetUrl: string): boolean {
    try {
      const itemDomain = new URL(itemUrl).hostname
      const targetDomain = new URL(targetUrl).hostname
      return itemDomain === targetDomain
    } catch {
      // Fallback to string comparison
      return itemUrl.includes(targetUrl) || targetUrl.includes(itemUrl)
    }
  }

  /**
   * Helper: Check if URL belongs to domain
   */
  private domainMatches(itemUrl: string, domain: string): boolean {
    try {
      const itemDomain = new URL(itemUrl).hostname
      return itemDomain === domain || itemDomain?.endsWith('.' + domain)
    } catch {
      return itemUrl.includes(domain)
    }
  }

  /**
   * Get competitor rankings for a keyword
   */
  async getCompetitorRankings(
    keyword: string,
    location?: string
  ): Promise<Array<{ domain: string; rank: number; url: string }>> {
    try {
      const serpData = await this.getGoogleSerp(keyword, location)
      const rankings: Array<{ domain: string; rank: number; url: string }> = []

      const seenDomains = new Set<string>()

      for (const item of serpData) {
        try {
          const domain = new URL(item.url).hostname
          if (domain && !seenDomains.has(domain)) {
            seenDomains.add(domain)
            rankings.push({
              domain,
              rank: item.rank_absolute || item.position || 101,
              url: item.url,
            })
          }
        } catch {
          // Skip invalid URLs
        }
      }

      return rankings
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to get competitor rankings: ${message}`)
    }
  }

  /**
   * Health check - verify API credentials work
   */
  async healthCheck(): Promise<boolean> {
    try {
      if (!this.isConfigured()) {
        return false
      }

      const response = await this.client.post<DataForSEOResponse>('/google/search/live/advanced', {
        data: [
          {
            keyword: 'test',
            location_name: 'United States',
            language_name: 'English',
            depth: 10,
          },
        ],
      })

      return response.data.status_code === 20000 || response.data.status_code === 40501
    } catch {
      return false
    }
  }
}

// Lazy-loaded singleton instance (to ensure .env is loaded first)
let instance: DataForSEOService | null = null

export function getDataForSEOService(): DataForSEOService {
  if (!instance) {
    instance = new DataForSEOService()
  }
  return instance
}

// Direct export for backward compatibility
export const dataForSEOService = {
  get isConfigured() {
    return getDataForSEOService().isConfigured()
  },
  async getGoogleSerp(keyword: string, location?: string) {
    return getDataForSEOService().getGoogleSerp(keyword, location)
  },
  async getMultipleKeywordsSerp(keywords: string[], location?: string) {
    return getDataForSEOService().getMultipleKeywordsSerp(keywords, location)
  },
  findRankingPosition(serpData: DataForSEOKeywordData[], targetUrl: string) {
    return getDataForSEOService().findRankingPosition(serpData, targetUrl)
  },
  findAllRankingsForDomain(serpData: DataForSEOKeywordData[], domain: string) {
    return getDataForSEOService().findAllRankingsForDomain(serpData, domain)
  },
  getLocalPackResults(serpData: DataForSEOKeywordData[]) {
    return getDataForSEOService().getLocalPackResults(serpData)
  },
  async getCompetitorRankings(keyword: string, location?: string) {
    return getDataForSEOService().getCompetitorRankings(keyword, location)
  },
  async healthCheck() {
    return getDataForSEOService().healthCheck()
  }
} as any
