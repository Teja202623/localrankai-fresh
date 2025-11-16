import { useState, useEffect } from 'react'

export interface GeoGrid {
  id: string
  prospectId: string
  latitude: number
  longitude: number
  radius?: number
  gridHealth: number
  coverage?: number
  competitorsCount?: number
  marketShare?: number
  localRankings?: string // JSON
  competitorData?: string // JSON
  lastUpdated: string
}

export interface GeoCoverageSummary {
  totalGrids: number
  avgHealth: number
  totalCoverage: number
  avgCompetitors: number
  unhealthyGridCount: number
  healthyGridCount: number
  grids: GeoGrid[]
}

interface UseGeoGridsState {
  grids: GeoGrid[]
  coverage: GeoCoverageSummary | null
  unhealthyGrids: GeoGrid[]
  loading: boolean
  error: string | null
}

const initialState: UseGeoGridsState = {
  grids: [],
  coverage: null,
  unhealthyGrids: [],
  loading: false,
  error: null,
}

export function useGeoGrids(prospectId: string) {
  const [state, setState] = useState<UseGeoGridsState>(initialState)

  // Fetch all geo grids for prospect
  const fetchGrids = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids/prospect/${prospectId}`)
      if (!response.ok) throw new Error('Failed to fetch geo grids')
      const data = await response.json()
      setState((prev) => ({ ...prev, grids: data, loading: false }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message, loading: false }))
    }
  }

  // Fetch coverage summary
  const fetchCoverageSummary = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids/prospect/${prospectId}/coverage`)
      if (!response.ok) throw new Error('Failed to fetch coverage summary')
      const data = await response.json()
      setState((prev) => ({ ...prev, coverage: data }))
    } catch (error) {
      console.error('Coverage summary fetch failed:', error)
    }
  }

  // Fetch unhealthy grids
  const fetchUnhealthyGrids = async (threshold = 50) => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/geo-grids/prospect/${prospectId}/unhealthy?threshold=${threshold}`
      )
      if (!response.ok) throw new Error('Failed to fetch unhealthy grids')
      const data = await response.json()
      setState((prev) => ({ ...prev, unhealthyGrids: data }))
    } catch (error) {
      console.error('Unhealthy grids fetch failed:', error)
    }
  }

  // Find grids near a coordinate
  const findGridsNear = async (latitude: number, longitude: number, radiusMiles = 50) => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/geo-grids/prospect/${prospectId}/nearby?latitude=${latitude}&longitude=${longitude}&radius=${radiusMiles}`
      )
      if (!response.ok) throw new Error('Failed to fetch nearby grids')
      return await response.json()
    } catch (error) {
      console.error('Nearby grids fetch failed:', error)
      return []
    }
  }

  // Create new geo grid
  const createGrid = async (gridData: Omit<GeoGrid, 'id' | 'prospectId' | 'lastUpdated'>) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...gridData, prospectId }),
      })
      if (!response.ok) throw new Error('Failed to create geo grid')
      const data = await response.json()
      setState((prev) => ({
        ...prev,
        grids: [...prev.grids, data],
        loading: false,
      }))
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message, loading: false }))
      throw error
    }
  }

  // Update geo grid
  const updateGrid = async (gridId: string, gridData: Partial<GeoGrid>) => {
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids/${gridId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gridData),
      })
      if (!response.ok) throw new Error('Failed to update geo grid')
      const data = await response.json()
      setState((prev) => ({
        ...prev,
        grids: prev.grids.map((g) => (g.id === gridId ? data : g)),
      }))
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message }))
      throw error
    }
  }

  // Update local rankings for a grid
  const updateLocalRankings = async (gridId: string, rankings: any) => {
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids/${gridId}/local-rankings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rankings }),
      })
      if (!response.ok) throw new Error('Failed to update local rankings')
      const data = await response.json()
      setState((prev) => ({
        ...prev,
        grids: prev.grids.map((g) => (g.id === gridId ? data : g)),
      }))
      return data
    } catch (error) {
      console.error('Local rankings update failed:', error)
      throw error
    }
  }

  // Update competitor data for a grid
  const updateCompetitorData = async (gridId: string, competitors: any) => {
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids/${gridId}/competitors`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ competitors }),
      })
      if (!response.ok) throw new Error('Failed to update competitor data')
      const data = await response.json()
      setState((prev) => ({
        ...prev,
        grids: prev.grids.map((g) => (g.id === gridId ? data : g)),
      }))
      return data
    } catch (error) {
      console.error('Competitor data update failed:', error)
      throw error
    }
  }

  // Delete grid
  const deleteGrid = async (gridId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/geo-grids/${gridId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete geo grid')
      setState((prev) => ({
        ...prev,
        grids: prev.grids.filter((g) => g.id !== gridId),
      }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setState((prev) => ({ ...prev, error: message }))
      throw error
    }
  }

  // Initial data load
  useEffect(() => {
    fetchGrids()
    fetchCoverageSummary()
    fetchUnhealthyGrids()
  }, [prospectId])

  return {
    ...state,
    fetchGrids,
    fetchCoverageSummary,
    fetchUnhealthyGrids,
    findGridsNear,
    createGrid,
    updateGrid,
    updateLocalRankings,
    updateCompetitorData,
    deleteGrid,
  }
}
