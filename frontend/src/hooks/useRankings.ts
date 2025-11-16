import { useState, useEffect } from 'react'

export interface Keyword {
  id: string
  prospectId: string
  keyword: string
  searchVolume?: number
  difficulty?: number
  intent?: string
  currentRank?: number
  currentUrl?: string
  trafficsEstimate?: number
  lastChecked?: string
  createdAt: string
  updatedAt: string
}

export interface KeywordMetrics {
  totalKeywords: number
  top10: number
  top20: number
  top50: number
  top100: number
  avgRank: number | null
}

export interface RankingSnapshot {
  id: string
  prospectId: string
  date: string
  totalKeywords: number
  top10Count: number
  top20Count: number
  top50Count: number
  top100Count: number
  avgRank: number | null
  createdAt: string
}

export interface RankingTrend {
  startTop10: number
  endTop10: number
  top10Change: number
  startAvgRank: number | null
  endAvgRank: number | null
  avgRankChange: number | null
  trend: 'improving' | 'declining' | 'stable' | 'no_data'
}

export interface RankingReport {
  prospect: any
  keywords: Keyword[]
  summary: KeywordMetrics
  competitors: any[]
  trend: {
    days7: RankingTrend
    days30: RankingTrend
    days90: RankingTrend
  }
}

interface UseRankingsState {
  keywords: Keyword[]
  metrics: KeywordMetrics | null
  snapshot: RankingSnapshot | null
  trend: { days7: RankingTrend; days30: RankingTrend; days90: RankingTrend } | null
  report: RankingReport | null
  opportunities: Keyword[]
  threats: Keyword[]
  loading: boolean
  error: string | null
}

const initialState: UseRankingsState = {
  keywords: [],
  metrics: null,
  snapshot: null,
  trend: null,
  report: null,
  opportunities: [],
  threats: [],
  loading: false,
  error: null,
}

export function useRankings(prospectId: string) {
  const [state, setState] = useState<UseRankingsState>(initialState)

  // Fetch keywords for prospect
  const fetchKeywords = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await fetch(`http://localhost:3001/api/keywords/prospect/${prospectId}`)
      if (!response.ok) throw new Error('Failed to fetch keywords')
      const data = await response.json()
      setState((prev) => ({ ...prev, keywords: data, loading: false }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message, loading: false }))
    }
  }

  // Fetch metrics
  const fetchMetrics = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/keywords/prospect/${prospectId}/metrics`)
      if (!response.ok) throw new Error('Failed to fetch metrics')
      const data = await response.json()
      setState((prev) => ({ ...prev, metrics: data }))
    } catch (error) {
      console.error('Metrics fetch failed:', error)
    }
  }

  // Fetch latest snapshot
  const fetchSnapshot = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/rankings/prospect/${prospectId}/latest`)
      if (!response.ok) throw new Error('No snapshot found')
      const data = await response.json()
      setState((prev) => ({ ...prev, snapshot: data }))
    } catch (error) {
      // Snapshots may not exist yet, silently fail
    }
  }

  // Fetch trend analysis
  const fetchTrend = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/ranking-tracker/prospect/${prospectId}/trend`)
      if (!response.ok) throw new Error('Failed to fetch trend')
      const data = await response.json()
      setState((prev) => ({ ...prev, trend: data }))
    } catch (error) {
      console.error('Trend fetch failed:', error)
    }
  }

  // Fetch comprehensive report
  const fetchReport = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await fetch(`http://localhost:3001/api/ranking-tracker/prospect/${prospectId}/report`)
      if (!response.ok) throw new Error('Failed to fetch report')
      const data = await response.json()
      setState((prev) => ({ ...prev, report: data, loading: false }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message, loading: false }))
    }
  }

  // Fetch opportunities
  const fetchOpportunities = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/ranking-tracker/prospect/${prospectId}/opportunities`)
      if (!response.ok) throw new Error('Failed to fetch opportunities')
      const data = await response.json()
      setState((prev) => ({ ...prev, opportunities: data }))
    } catch (error) {
      console.error('Opportunities fetch failed:', error)
    }
  }

  // Fetch threats
  const fetchThreats = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/ranking-tracker/prospect/${prospectId}/threats`)
      if (!response.ok) throw new Error('Failed to fetch threats')
      const data = await response.json()
      setState((prev) => ({ ...prev, threats: data }))
    } catch (error) {
      console.error('Threats fetch failed:', error)
    }
  }

  // Update rankings from DataForSEO
  const updateRankings = async (websiteUrl?: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await fetch(`http://localhost:3001/api/ranking-tracker/prospect/${prospectId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteUrl }),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update rankings')
      }
      const data = await response.json()
      setState((prev) => ({ ...prev, loading: false }))
      // Refresh all data after update
      await Promise.all([fetchKeywords(), fetchMetrics(), fetchSnapshot(), fetchTrend(), fetchOpportunities()])
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message, loading: false }))
      throw error
    }
  }

  // Update competitor rankings
  const updateCompetitorRankings = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await fetch(`http://localhost:3001/api/ranking-tracker/prospect/${prospectId}/update-competitors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update competitor rankings')
      }
      const data = await response.json()
      setState((prev) => ({ ...prev, loading: false }))
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message, loading: false }))
      throw error
    }
  }

  // Initial data load
  useEffect(() => {
    fetchKeywords()
    fetchMetrics()
    fetchSnapshot()
    fetchTrend()
    fetchReport()
    fetchOpportunities()
    fetchThreats()
  }, [prospectId])

  return {
    ...state,
    fetchKeywords,
    fetchMetrics,
    fetchSnapshot,
    fetchTrend,
    fetchReport,
    fetchOpportunities,
    fetchThreats,
    updateRankings,
    updateCompetitorRankings,
  }
}
