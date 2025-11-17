import { prisma } from '../lib/prisma.js'

export interface GeoGridInsight {
  dominantAreas: Array<{
    suburb: string
    rank: number
    competitors: string[]
  }>
  top3Areas: Array<{
    suburb: string
    rank: number
    competitors: string[]
  }>
  gapAreas: Array<{
    suburb: string
    yourRank: number | null
    topCompetitor: string
    topRank: number
    opportunity: string
  }>
  overview: {
    totalCells: number
    cellsInTop3: number
    top3Percentage: number
    dominationRate: number
  }
}

/**
 * Extract suburb/area names from coordinates
 * For now, uses a simple approximation based on lat/lng
 * In production, could integrate with Google Reverse Geocoding API
 */
const getLocationName = async (lat: number, lng: number): Promise<string> => {
  // Simple approximation: round to 2 decimals to group nearby cells
  // Could be enhanced with reverse geocoding service
  const latRounded = Math.round(lat * 100) / 100
  const lngRounded = Math.round(lng * 100) / 100
  return `Area (${latRounded}, ${lngRounded})`
}

/**
 * Analyze geo-grid data to extract insights
 * Categorizes cells into: dominant (rank 1), top 3, and gaps (rank 4+)
 */
export const analyzeGeoGridData = async (
  gridData: any,
  targetBusinessName: string
): Promise<GeoGridInsight> => {
  const grid = gridData.grid || []
  const totalCells = grid.length

  const dominantAreas: GeoGridInsight['dominantAreas'] = []
  const top3Areas: GeoGridInsight['top3Areas'] = []
  const gapAreas: GeoGridInsight['gapAreas'] = []

  let cellsInTop3 = 0
  let dominationCount = 0

  // Process cells to categorize them
  for (const cell of grid) {
    if (!cell.items || cell.items.length === 0) continue

    // Find target business in this cell
    const targetBusiness = cell.items.find(
      (item: any) => item.title?.toLowerCase().includes(targetBusinessName.toLowerCase())
    )

    const locationName = await getLocationName(cell.lat, cell.lng)

    if (targetBusiness) {
      // Business found in this cell
      if (targetBusiness.rankAbsolute <= 3) {
        cellsInTop3++

        if (targetBusiness.rankAbsolute === 1) {
          dominationCount++
          dominantAreas.push({
            suburb: locationName,
            rank: 1,
            competitors: cell.items
              .slice(1, 3)
              .map((item: any) => item.title)
              .filter(Boolean),
          })
        } else {
          // Rank 2-3: add to top3Areas
          top3Areas.push({
            suburb: locationName,
            rank: targetBusiness.rankAbsolute,
            competitors: cell.items
              .slice(1, 3)
              .map((item: any) => item.title)
              .filter(Boolean),
          })
        }
      } else {
        // In top 20 but not top 3 - gap area
        const topCompetitor = cell.items[0]
        gapAreas.push({
          suburb: locationName,
          yourRank: targetBusiness.rankAbsolute,
          topCompetitor: topCompetitor.title,
          topRank: topCompetitor.rankAbsolute,
          opportunity: `${topCompetitor.title} is ranking #1. You're at position ${targetBusiness.rankAbsolute}. Opportunity to move up.`,
        })
      }
    } else {
      // Business not found in top 20 - major gap
      const topCompetitor = cell.items[0]
      gapAreas.push({
        suburb: locationName,
        yourRank: null,
        topCompetitor: topCompetitor.title,
        topRank: topCompetitor.rankAbsolute,
        opportunity: `Not appearing in top 20. ${topCompetitor.title} owns this area. High-value opportunity.`,
      })
    }
  }

  return {
    dominantAreas,
    top3Areas,
    gapAreas,
    overview: {
      totalCells,
      cellsInTop3,
      top3Percentage: totalCells > 0 ? Math.round((cellsInTop3 / totalCells) * 100) : 0,
      dominationRate: totalCells > 0 ? Math.round((dominationCount / totalCells) * 100) : 0,
    },
  }
}

/**
 * Generate insights from template when LLM is not available
 * Creates 3 categories: Red (gaps), Amber (rank 4-5), Green (rank 1-3)
 */
const generateTemplateInsights = (
  analysis: GeoGridInsight,
  targetBusinessName: string
) => {
  const insights = []

  // Categorize gap areas by ranking severity
  const redAreas = analysis.gapAreas.filter(
    a => a.yourRank === null || a.yourRank > 5
  ) // Not visible or rank 6+
  const amberAreas = analysis.gapAreas.filter(
    a => a.yourRank && a.yourRank >= 4 && a.yourRank <= 5
  ) // Rank 4-5
  // GREEN: combine dominantAreas (rank 1) + top3Areas (rank 2-3)
  const greenAreas = [...analysis.dominantAreas, ...analysis.top3Areas] // All rank 1-3

  // Insight 1: RED - Areas needing immediate work (Rank 5+)
  if (redAreas.length > 0) {
    const redCount = redAreas.length
    const redLocationsList = redAreas.map(a => `• ${a.suburb}`).join('\n')

    insights.push({
      title: `🔴 CRITICAL: ${redCount} Areas Need Immediate Attention`,
      body: `You're either not appearing or severely underranking (position 5+) in ${redCount} market areas:\n\n${redLocationsList}\n\nThis represents lost market share. ${redAreas[0]?.topCompetitor || 'Competitors'} are capturing these high-value leads. Immediate action needed.`,
      impact: 5,
      urgency: 'critical',
      successRate: 65,
      successTimeframe: '45-60 days',
      psychologicalTrigger: 'urgency',
      primaryCTA: {
        text: '🚨 Start Recovery Plan',
        action: 'claim-territory',
        urgencySignal: true,
      },
    })
  }

  // Insight 2: AMBER - Areas needing improvement (Rank 4-5)
  if (amberAreas.length > 0) {
    const amberCount = amberAreas.length
    const amberLocationsList = amberAreas.map(a => `• ${a.suburb}`).join('\n')

    insights.push({
      title: `🟠 HIGH PRIORITY: ${amberCount} Areas Ranking 4-5`,
      body: `You're close to breaking into top 3 in ${amberCount} key areas:\n\n${amberLocationsList}\n\nThese are high-conversion opportunities where you're already visible. Small optimizations can move you from position 4-5 to top 3, significantly increasing lead volume.`,
      impact: 4,
      urgency: 'high',
      successRate: 78,
      successTimeframe: '21-30 days',
      psychologicalTrigger: 'scarcity',
      primaryCTA: {
        text: '⚡ Optimize to Top 3',
        action: 'expand-dominance',
        urgencySignal: true,
      },
    })
  }

  // Insight 3: GREEN - Areas to protect (Rank 1-3)
  if (greenAreas.length > 0) {
    const greenCount = greenAreas.length
    const greenLocationsList = greenAreas.map(a => `• ${a.suburb}`).join('\n')

    insights.push({
      title: `🟢 DEFEND: ${greenCount} Areas Where You Own Top 3`,
      body: `You're ranking in top 3 (positions 1-3) in ${greenCount} strong markets:\n\n${greenLocationsList}\n\nThese are your most profitable areas. Competitors are constantly working to take these from you. Monthly maintenance and continuous optimization is critical to retain this premium market position.`,
      impact: 4,
      urgency: 'high',
      successRate: 85,
      successTimeframe: 'Ongoing',
      psychologicalTrigger: 'loss_aversion',
      primaryCTA: {
        text: '🛡️ Protect Position',
        action: 'defend-position',
        urgencySignal: false,
      },
    })
  }

  return insights.slice(0, 3)
}

/**
 * Generate insights from geo-grid data
 * Uses template-based generation (no LLM dependency)
 */
export const generateGeoGridInsights = async (
  gridData: any,
  targetBusinessName: string
) => {
  const analysis = await analyzeGeoGridData(gridData, targetBusinessName)
  return generateTemplateInsights(analysis, targetBusinessName)
}

/**
 * Regenerate insights using live geo-grid data
 * Stores insights in database and returns them
 */
export const regenerateInsightsFromLiveData = async (
  gridData: any,
  targetBusinessName: string
) => {
  const windowEnd = new Date()
  const windowStart = new Date(windowEnd.getTime() - 14 * 24 * 60 * 60 * 1000)

  // Generate insights from geo-grid data
  const insightsList = await generateGeoGridInsights(gridData, targetBusinessName)

  if (!insightsList || insightsList.length === 0) {
    console.warn('[insightsLiveData] No insights generated from geo-grid data')
    return []
  }

  // Store insights in database
  const records = insightsList.map((insight: any) => ({
    tenantId: null,
    title: insight.title,
    body: insight.body,
    impact: insight.impact ? String(insight.impact) : 'high',
    evidenceRefs: insight.evidenceRefs ? JSON.stringify(insight.evidenceRefs) : '[]',
    sourceWindowStart: windowStart,
    sourceWindowEnd: windowEnd,
    promptVersion: 'geogrid.v1',
    modelSeed: 42,
    versionHash: `geogrid-${Date.now()}`,
    rawModelJson: JSON.stringify(insightsList),
    urgency: insight.urgency ?? null,
    successRate: insight.successRate ?? null,
    successTimeframe: insight.successTimeframe ?? null,
    psychologicalTrigger: insight.psychologicalTrigger ?? null,
    primaryCTA: insight.primaryCTA ? JSON.stringify(insight.primaryCTA) : null,
  }))

  try {
    // Clear old insights and insert new ones
    await prisma.$transaction([
      prisma.insight.deleteMany({ where: { tenantId: null } }),
      prisma.insight.createMany({ data: records }),
    ])

    // Return newly created insights
    return await prisma.insight.findMany({
      where: { tenantId: null },
      orderBy: { createdAt: 'desc' },
    })
  } catch (error) {
    console.error('[insightsLiveData] Error storing insights:', error)
    // Return the generated insights even if storage fails
    return insightsList.map((insight: any) => ({
      id: `temp-${Date.now()}-${Math.random()}`,
      ...insight,
      createdAt: new Date().toISOString(),
    }))
  }
}
