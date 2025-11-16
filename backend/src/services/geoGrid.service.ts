import { prisma } from '../lib/prisma.js'
import { GeoGrid } from '../generated/prisma/client.js'

export interface GeoGridCreateInput {
  prospectId: string
  latitude: number
  longitude: number
  radius?: number
  gridHealth?: number
}

export interface GeoGridUpdateInput {
  latitude?: number
  longitude?: number
  radius?: number
  gridHealth?: number
  coverage?: number
  competitorsCount?: number
  marketShare?: number
  localRankings?: string
  competitorData?: string
}

export interface LocalRankingData {
  keyword: string
  rank: number
  change?: number
}

export interface CompetitorPositionData {
  name: string
  keywords: string[]
  avgRank?: number
}

export class GeoGridService {
  /**
   * Create a new geo-grid location
   */
  static async createGeoGrid(data: GeoGridCreateInput): Promise<GeoGrid> {
    // Validate prospect exists
    const prospect = await prisma.prospect.findUnique({
      where: { id: data.prospectId },
    })
    if (!prospect) {
      throw new Error(`Prospect with ID ${data.prospectId} not found`)
    }

    return prisma.geoGrid.create({
      data: {
        prospectId: data.prospectId,
        latitude: data.latitude,
        longitude: data.longitude,
        radius: data.radius || 5, // Default 5 miles
        gridHealth: data.gridHealth || 0,
      },
    })
  }

  /**
   * Get all geo-grids for a prospect
   */
  static async getGridsByProspect(prospectId: string): Promise<GeoGrid[]> {
    return prisma.geoGrid.findMany({
      where: { prospectId },
      orderBy: { gridHealth: 'desc' },
    })
  }

  /**
   * Get a single geo-grid
   */
  static async getGridById(id: string): Promise<GeoGrid | null> {
    return prisma.geoGrid.findUnique({
      where: { id },
    })
  }

  /**
   * Update geo-grid data
   */
  static async updateGeoGrid(id: string, data: GeoGridUpdateInput): Promise<GeoGrid> {
    const geoGrid = await prisma.geoGrid.findUnique({
      where: { id },
    })
    if (!geoGrid) {
      throw new Error(`GeoGrid with ID ${id} not found`)
    }

    return prisma.geoGrid.update({
      where: { id },
      data: {
        latitude: data.latitude,
        longitude: data.longitude,
        radius: data.radius,
        gridHealth: data.gridHealth,
        coverage: data.coverage,
        competitorsCount: data.competitorsCount,
        marketShare: data.marketShare,
        localRankings: data.localRankings,
        competitorData: data.competitorData,
        lastUpdated: new Date(),
      },
    })
  }

  /**
   * Update local rankings for a grid
   */
  static async updateLocalRankings(
    geoGridId: string,
    rankings: LocalRankingData[]
  ): Promise<GeoGrid> {
    const geoGrid = await this.getGridById(geoGridId)
    if (!geoGrid) {
      throw new Error(`GeoGrid with ID ${geoGridId} not found`)
    }

    return this.updateGeoGrid(geoGridId, {
      localRankings: JSON.stringify(rankings),
    })
  }

  /**
   * Update competitor positions
   */
  static async updateCompetitorData(
    geoGridId: string,
    competitors: CompetitorPositionData[]
  ): Promise<GeoGrid> {
    const geoGrid = await this.getGridById(geoGridId)
    if (!geoGrid) {
      throw new Error(`GeoGrid with ID ${geoGridId} not found`)
    }

    return this.updateGeoGrid(geoGridId, {
      competitorData: JSON.stringify(competitors),
    })
  }

  /**
   * Delete a geo-grid
   */
  static async deleteGeoGrid(id: string): Promise<GeoGrid> {
    const geoGrid = await prisma.geoGrid.findUnique({
      where: { id },
    })
    if (!geoGrid) {
      throw new Error(`GeoGrid with ID ${id} not found`)
    }

    return prisma.geoGrid.delete({
      where: { id },
    })
  }

  /**
   * Get grids within a certain health threshold (for alerts)
   */
  static async getUnhealthyGrids(
    prospectId: string,
    healthThreshold: number = 50
  ): Promise<GeoGrid[]> {
    return prisma.geoGrid.findMany({
      where: {
        prospectId,
        gridHealth: { lt: healthThreshold },
      },
      orderBy: { gridHealth: 'asc' },
    })
  }

  /**
   * Calculate average grid health for a prospect
   */
  static async getAverageGridHealth(prospectId: string): Promise<number> {
    const grids = await this.getGridsByProspect(prospectId)
    if (grids.length === 0) return 0

    const totalHealth = grids.reduce((sum, grid) => sum + (grid.gridHealth || 0), 0)
    return totalHealth / grids.length
  }

  /**
   * Get coverage summary
   */
  static async getCoverageSummary(prospectId: string): Promise<{
    totalGrids: number
    avgHealth: number
    healthyGrids: number
    unhealthyGrids: number
    avgCoverage: number
    avgCompetitors: number
  }> {
    const grids = await this.getGridsByProspect(prospectId)

    if (grids.length === 0) {
      return {
        totalGrids: 0,
        avgHealth: 0,
        healthyGrids: 0,
        unhealthyGrids: 0,
        avgCoverage: 0,
        avgCompetitors: 0,
      }
    }

    const avgHealth = grids.reduce((sum, g) => sum + (g.gridHealth || 0), 0) / grids.length
    const healthyGrids = grids.filter((g) => (g.gridHealth || 0) >= 70).length
    const unhealthyGrids = grids.filter((g) => (g.gridHealth || 0) < 50).length
    const avgCoverage = grids.reduce((sum, g) => sum + (g.coverage || 0), 0) / grids.length
    const avgCompetitors = grids.reduce((sum, g) => sum + (g.competitorsCount || 0), 0) / grids.length

    return {
      totalGrids: grids.length,
      avgHealth,
      healthyGrids,
      unhealthyGrids,
      avgCoverage,
      avgCompetitors,
    }
  }

  /**
   * Find grids near a coordinate (simple distance calc)
   */
  static async getGridsNearCoordinate(
    prospectId: string,
    latitude: number,
    longitude: number,
    radiusMiles: number = 10
  ): Promise<GeoGrid[]> {
    const allGrids = await this.getGridsByProspect(prospectId)

    // Simple Haversine distance calculation
    const earthRadiusMiles = 3959
    const filtered = allGrids.filter((grid) => {
      const lat1 = (latitude * Math.PI) / 180
      const lat2 = (grid.latitude * Math.PI) / 180
      const deltaLat = ((grid.latitude - latitude) * Math.PI) / 180
      const deltaLon = ((grid.longitude - longitude) * Math.PI) / 180

      const a =
        Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
        Math.cos(lat1) *
          Math.cos(lat2) *
          Math.sin(deltaLon / 2) *
          Math.sin(deltaLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const distance = earthRadiusMiles * c

      return distance <= radiusMiles
    })

    return filtered.sort((a, b) => (b.gridHealth || 0) - (a.gridHealth || 0))
  }
}
