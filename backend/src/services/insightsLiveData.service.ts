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
 * Extract suburb/area names from coordinates using Google Reverse Geocoding API
 * Converts lat/lng to human-readable street/suburb names
 */
const getLocationName = async (lat: number, lng: number): Promise<string> => {
  try {
    // Check if Google Maps API key is configured
    const apiKey = process.env.GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      console.warn('[getLocationName] GOOGLE_MAPS_API_KEY not configured, using fallback')
      const latRounded = Math.round(lat * 100) / 100
      const lngRounded = Math.round(lng * 100) / 100
      return `Area (${latRounded}, ${lngRounded})`
    }

    // Call Google Reverse Geocoding API with timeout
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const response = await fetch(url, { signal: controller.signal })
    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`Geocoding API returned status ${response.status}`)
    }

    const data = await response.json() as any

    // Extract address components: street, suburb, state
    if (data.results && data.results.length > 0) {
      const result = data.results[0]
      const addressComponents = result.address_components || []

      // Extract different address levels
      let streetNumber = ''
      let streetName = ''
      let suburb = ''
      let state = ''

      // Priority order: extract each component type
      for (const component of addressComponents) {
        const types = component.types || []
        const longName = component.long_name

        // Street number (e.g., "8", "13")
        if (types.includes('street_number') && !streetNumber) {
          streetNumber = longName
        }
        // Street name (e.g., "Elbe Crescent", "Woodville Park Drive")
        if (types.includes('route') && !streetName) {
          streetName = longName
        }
        // Suburb/Locality (e.g., "Werribee", "Hoppers Crossing")
        if (types.includes('locality') && !suburb) {
          suburb = longName
        }
        // State (e.g., "VIC", "NSW")
        if (types.includes('administrative_area_level_1') && !state) {
          state = component.short_name
        }
      }

      // Build formatted location string with street name
      // Priority: Street + Suburb State > Just Suburb State > Formatted Address
      if (streetName && suburb && state) {
        // Full address: "Elbe Crescent, Werribee VIC"
        return `${streetName}, ${suburb} ${state}`
      } else if (streetName && suburb) {
        // Without state: "Elbe Crescent, Werribee"
        return `${streetName}, ${suburb}`
      } else if (suburb && state) {
        // No street name: "Werribee VIC"
        return `${suburb} ${state}`
      } else if (suburb) {
        // Only suburb: "Werribee"
        return suburb
      }

      // Fallback to full formatted address if components incomplete
      return result.formatted_address || `Area (${lat}, ${lng})`
    }

    // No results from geocoding API
    const latRounded = Math.round(lat * 100) / 100
    const lngRounded = Math.round(lng * 100) / 100
    return `Area (${latRounded}, ${lngRounded})`
  } catch (error) {
    // Log error but don't fail - use fallback
    console.error('[getLocationName] Error reverse geocoding:', error instanceof Error ? error.message : String(error))
    const latRounded = Math.round(lat * 100) / 100
    const lngRounded = Math.round(lng * 100) / 100
    return `Area (${latRounded}, ${lngRounded})`
  }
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
 * Calculate estimated monthly financial impact based on grid analysis
 * Uses average lead value and conversion rates
 */
const calculateMonetaryImpact = (
  areaCount: number,
  urgency: string
): { monthly: number; annual: number } => {
  // Conservative estimates for local service businesses
  const avgLeadValue = 150 // Average value per lead
  const leadsPerMonth = 2 // Average leads per area per month

  // Different impact multipliers based on urgency
  const impactMultiplier =
    urgency === 'critical' ? 3.5 : // High-value recovery opportunities
    urgency === 'high' ? 2.5 : // Medium-value opportunities
    1.5 // Defensive - protecting existing leads

  const monthly = Math.round(areaCount * leadsPerMonth * avgLeadValue * impactMultiplier)
  const annual = monthly * 12

  return { monthly, annual }
}

/**
 * Calculate market intelligence based on real suburb data and industry benchmarks
 * Queries actual ABS Census population data and industry benchmarks from database
 */
const calculateMarketIntelligence = async (
  areaCount: number,
  suburbs: string[],
  topCompetitor?: string,
  industry: string = 'plumbing',
  region: string = 'VIC'
) => {
  // Get industry benchmark from database (with fallback to defaults)
  let dbBenchmark = await prisma.industryBenchmark.findFirst({
    where: { industry: industry.toLowerCase(), region },
  })

  // Use database benchmark or fallback to defaults
  const benchmark = dbBenchmark || {
    avgPopulationPerArea: 85000,
    leadsPerCapita: 1 / 6000,
    avgLeadValue: 200,
    competitorCaptureRate: 0.75,
  }

  // Get real population data for suburbs if available, else use average
  let totalPopulation = 0
  if (suburbs.length > 0) {
    const populationRecords = await prisma.suburbPopulation.findMany({
      where: { suburbName: { in: suburbs }, state: region },
    })

    if (populationRecords.length > 0) {
      totalPopulation = populationRecords.reduce((sum, p) => sum + p.population, 0)
    } else {
      // Fallback to average if no records found
      totalPopulation = areaCount * benchmark.avgPopulationPerArea
    }
  } else {
    // No suburbs specified, use average
    totalPopulation = areaCount * benchmark.avgPopulationPerArea
  }

  // Calculate market size using real data
  const leadsPerWeek = totalPopulation * benchmark.leadsPerCapita
  const leadsPerYear = leadsPerWeek * 52
  const totalMarketValue = leadsPerYear * benchmark.avgLeadValue

  // What competitors capture
  const competitorValue = totalMarketValue * benchmark.competitorCaptureRate

  // Your opportunity (if you capture 25%)
  const yourOpportunity = totalMarketValue * 0.25

  // By ranking position
  const byRank = {
    rank1: Math.round(totalMarketValue * 0.45), // 45% CTR
    rank2: Math.round(totalMarketValue * 0.30), // 30% CTR
    rank3: Math.round(totalMarketValue * 0.15), // 15% CTR
    current: 0, // Not ranked
  }

  return {
    totalPopulation: Math.round(totalPopulation),
    leadsPerWeek: Math.round(leadsPerWeek),
    leadsPerYear: Math.round(leadsPerYear),
    totalMarketValue: Math.round(totalMarketValue),
    competitorCaptureValue: Math.round(competitorValue),
    yourOpportunity: Math.round(yourOpportunity),
    byRank,
    monthlyAtRank2: Math.round(byRank.rank2 / 12),
    topCompetitor: topCompetitor || 'Top competitors',
  }
}

/**
 * Format market intelligence for display in insights
 */
const formatMarketIntelligence = (intel: Awaited<ReturnType<typeof calculateMarketIntelligence>>) => {
  return `
📊 MARKET INTELLIGENCE:
Population: ${(intel.totalPopulation / 1000).toFixed(0)}K residents
Weekly leads: ~${intel.leadsPerWeek} searches
Annual market: $${(intel.totalMarketValue / 1000).toFixed(0)}K
Top competitors: $${(intel.competitorCaptureValue / 1000).toFixed(0)}K (75%)

💰 YOUR OPPORTUNITY (If you rank #2):
Monthly recurring: $${intel.monthlyAtRank2.toLocaleString()}
Annual revenue: $${intel.byRank.rank2.toLocaleString()}

Rank #1 potential: $${(intel.byRank.rank1 / 1000).toFixed(0)}K/year
Rank #2 potential: $${(intel.byRank.rank2 / 1000).toFixed(0)}K/year
Rank #3 potential: $${(intel.byRank.rank3 / 1000).toFixed(0)}K/year
`
}

/**
 * Generate insights from template when LLM is not available
 * Creates 3 categories: Red (gaps), Amber (rank 4-5), Green (rank 1-3)
 */
const generateTemplateInsights = async (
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
    const redMonetaryImpact = calculateMonetaryImpact(redCount, 'critical')
    const marketIntel = await calculateMarketIntelligence(redCount, redAreas.map(a => a.suburb), redAreas[0]?.topCompetitor)

    insights.push({
      title: `🔴 CRITICAL: ${redCount} Areas Need Immediate Attention ($${(marketIntel.totalMarketValue / 1000).toFixed(0)}K Market)`,
      body: `You're either not appearing or severely underranking (position 5+) in ${redCount} market areas:\n\n${redLocationsList}\n\n${formatMarketIntelligence(marketIntel)}\n${redAreas[0]?.topCompetitor || 'Competitors'} are capturing the majority of these high-value leads right now. Every month you're not ranked, you're losing ~$${marketIntel.monthlyAtRank2.toLocaleString()}/month in recurring revenue.\n\nImmediate action needed to reclaim this market share.`,
      impact: 5,
      urgency: 'critical',
      monetaryImpact: redMonetaryImpact,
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
    const amberMonetaryImpact = calculateMonetaryImpact(amberCount, 'high')
    const marketIntel = await calculateMarketIntelligence(amberCount, amberAreas.map(a => a.suburb))

    insights.push({
      title: `🟠 HIGH PRIORITY: ${amberCount} Areas Ranking 4-5 ($${(marketIntel.totalMarketValue / 1000).toFixed(0)}K Opportunity)`,
      body: `You're close to breaking into top 3 in ${amberCount} key areas:\n\n${amberLocationsList}\n\n${formatMarketIntelligence(marketIntel)}\nYou're already visible in these areas (positions 4-5), meaning you're capturing only 3-5% of the market. Moving to position #3 means jumping to 15% market share = $${marketIntel.byRank.rank3.toLocaleString()}/year additional revenue.\n\nThese are high-ROI quick wins. Small optimizations can move you from position 4-5 to top 3, significantly increasing your lead volume.`,
      impact: 4,
      urgency: 'high',
      monetaryImpact: amberMonetaryImpact,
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
    const greenMonetaryImpact = calculateMonetaryImpact(greenCount, 'medium')
    const marketIntel = await calculateMarketIntelligence(greenCount, greenAreas.map(a => a.suburb))

    // Calculate average rank to determine current revenue capture
    const avgRank = greenAreas.reduce((sum, a) => sum + a.rank, 0) / greenAreas.length
    let currentCapturePercentage = 0.45 // Default to rank 1
    if (avgRank > 1 && avgRank <= 2) {
      currentCapturePercentage = 0.375 // Average of rank 1 (45%) and rank 2 (30%)
    } else if (avgRank > 2 && avgRank <= 3) {
      currentCapturePercentage = 0.30 // Average of rank 2 (30%) and rank 3 (15%)
    } else if (avgRank > 3) {
      currentCapturePercentage = 0.15
    }

    const currentRevenue = Math.round(marketIntel.totalMarketValue * currentCapturePercentage)
    const lossAtRank5 = Math.round(marketIntel.totalMarketValue * 0.03) // Drop to rank 5 = 3%
    const monthlyAtRisk = Math.round((currentRevenue - lossAtRank5) / 12)

    insights.push({
      title: `🟢 DEFEND: ${greenCount} Areas Where You Own Top 3 ($${(currentRevenue / 1000).toFixed(0)}K/Year Revenue)`,
      body: `You're ranking in top 3 (positions 1-3) in ${greenCount} strong markets:\n\n${greenLocationsList}\n\n${formatMarketIntelligence(marketIntel)}\n📊 CURRENT REVENUE AT STAKE:\nYou're currently capturing: $${currentRevenue.toLocaleString()}/year across these ${greenCount} areas\nAverage rank: #${avgRank.toFixed(1)}\n\n⚠️ RISK ANALYSIS:\nIf you drop to position #5 in these areas, you lose: $${monthlyAtRisk.toLocaleString()}/month\nTotal annual exposure: $${(monthlyAtRisk * 12).toLocaleString()}\n\nThese are your most profitable areas. Competitors are constantly working to take these from you. Monthly maintenance and continuous optimization is critical to defend and grow this premium market position.`,
      impact: 4,
      urgency: 'high',
      monetaryImpact: greenMonetaryImpact,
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
    monetaryImpact: insight.monetaryImpact?.monthly ?? null,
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
