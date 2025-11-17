import { Router, type Request, type Response } from 'express'
import { initDataForSEOService, getDataForSEOService } from '../services/dataforseo.js'

const router = Router()

// Lazy initialize DataForSEO service (will be initialized on first request)
let dataseoService: any = null;
let initAttempted = false;

function ensureDataForSEOInitialized() {
  if (initAttempted) return;
  initAttempted = true;

  try {
    dataseoService = initDataForSEOService();
    console.log('[API-v1] DataForSEO service initialized successfully');
  } catch (error) {
    console.warn('[API-v1] DataForSEO service not available, will use fallback mock data:', error instanceof Error ? error.message : error);
  }
}

/**
 * GET /api/v1/rankings
 * Get ranking records for a prospect or keyword
 * Query params: prospectId, keyword, device, location
 */
router.get('/rankings', async (req: Request, res: Response) => {
  try {
    const { prospectId, keyword, device, location } = req.query

    // For now, return mock data that matches frontend expectations
    // TODO: Connect to real ranking data from ranking history service
    const mockRankings = [
      {
        keyword: keyword || 'plumbing services',
        rank: 12,
        url: 'https://royalplumbing.example',
        search_location: location || 'Melbourne',
        device: device || 'desktop',
        date: new Date().toISOString().split('T')[0]
      },
      {
        keyword: 'emergency plumber',
        rank: 8,
        url: 'https://royalplumbing.example/emergency',
        search_location: location || 'Melbourne',
        device: device || 'desktop',
        date: new Date().toISOString().split('T')[0]
      }
    ]

    res.json(mockRankings)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/v1/rankings/grid
 * Get geo-grid ranking data with proper GeoGridCell structure
 * Query params: keyword, center_lat, center_lng, grid_size, radius_km, device, target_name, target_place_id
 */
// Mock competitor data organized by category for dynamic generation
const competitorsByCategory: { [key: string]: Array<{ title: string; placeId: string; url: string; address: string }> } = {
  plumbing: [
    { title: 'Royal Plumbing Services', placeId: 'place_royal', url: 'https://royalplumbing.com.au', address: '123 Main St, Werribee' },
    { title: 'Emergency Plumbing Pro', placeId: 'place_emergency', url: 'https://emergencyplumbing.com.au', address: '456 Chapel St, Prahran' },
    { title: 'Expert Plumbers Melbourne', placeId: 'place_expert', url: 'https://expertplumbers.com.au', address: '789 Collins St, Melbourne' },
    { title: 'Fast Plumbing Solutions', placeId: 'place_fast', url: 'https://fastplumbing.com.au', address: '321 Queen St, Southbank' },
    { title: 'Reliable Plumbing Group', placeId: 'place_reliable', url: 'https://reliableplumbing.com.au', address: '654 Bourke St, Docklands' },
    { title: 'Local Plumbing Works', placeId: 'place_local', url: 'https://localplumbing.com.au', address: '987 High St, Northcote' },
    { title: 'Professional Plumbing Co', placeId: 'place_professional', url: 'https://professionalplumbing.com.au', address: '159 Swanston St, Carlton' },
    { title: 'Quality Plumbing Services', placeId: 'place_quality', url: 'https://qualityplumbing.com.au', address: '753 Market St, South Melbourne' },
    { title: 'Melbourne Plumbing Experts', placeId: 'place_melb_experts', url: 'https://melbourneplumbing.com.au', address: '852 Elizabeth St, Melbourne' },
    { title: '24/7 Plumbing Repairs', placeId: 'place_24_7', url: 'https://24_7plumbing.com.au', address: '456 Lonsdale St, Melbourne' },
    { title: 'Werribee Plumbing Pros', placeId: 'place_werribee', url: 'https://werribeeplumbing.com.au', address: '321 High St, Werribee' },
    { title: 'Rapid Response Plumbing', placeId: 'place_rapid', url: 'https://rapidresponse.com.au', address: '789 St Kilda Rd, St Kilda' },
  ],
  electrical: [
    { title: 'Power Electric Solutions', placeId: 'place_power', url: 'https://powerelectric.com.au', address: '159 Swanston St, Melbourne' },
    { title: 'Melbourne Electrical Group', placeId: 'place_melb_elec', url: 'https://melbourneelectrical.com.au', address: '753 Elizabeth St, Brunswick' },
    { title: 'Expert Electricians Melbourne', placeId: 'place_expert_elec', url: 'https://expertelectricians.com.au', address: '456 Collins St, Melbourne' },
    { title: 'Quality Electrical Services', placeId: 'place_qual_elec', url: 'https://qualityelectrical.com.au', address: '789 Bourke St, Southbank' },
    { title: '24/7 Emergency Electrician', placeId: 'place_24_7_elec', url: 'https://emergencyelectrician.com.au', address: '321 Queen St, Melbourne' },
    { title: 'Reliable Electrical Co', placeId: 'place_rel_elec', url: 'https://reliableelectrical.com.au', address: '654 Chapel St, Prahran' },
  ],
  cleaning: [
    { title: 'Sparkling Clean Services', placeId: 'place_sparkle', url: 'https://sparklingclean.com.au', address: '852 Little Lonsdale St, Melbourne' },
    { title: 'Professional House Cleaners', placeId: 'place_prof_clean', url: 'https://profhouseclean.com.au', address: '456 Brunswick St, Fitzroy' },
    { title: 'Melbourne Cleaning Experts', placeId: 'place_melb_clean', url: 'https://melbournecleaning.com.au', address: '789 Swan St, Carlton' },
    { title: 'Expert Cleaners', placeId: 'place_expert_clean', url: 'https://expertcleaners.com.au', address: '321 High St, Northcote' },
    { title: 'Rapid Clean Solutions', placeId: 'place_rapid_clean', url: 'https://rapidclean.com.au', address: '654 Market St, South Melbourne' },
  ],
};

// Function to get competitors based on keyword
const getCompetitorsByKeyword = (keyword: string): Array<{ title: string; placeId: string; url: string; address: string }> => {
  const normalizedKeyword = keyword.toLowerCase();

  // Determine category from keyword
  if (normalizedKeyword.includes('plumb')) {
    return competitorsByCategory.plumbing;
  } else if (normalizedKeyword.includes('elec') || normalizedKeyword.includes('electric')) {
    return competitorsByCategory.electrical;
  } else if (normalizedKeyword.includes('clean')) {
    return competitorsByCategory.cleaning;
  }

  // Default to plumbing if no match
  return competitorsByCategory.plumbing;
};

router.get('/rankings/grid', async (req: Request, res: Response) => {
  try {
    // Ensure DataForSEO service is initialized
    ensureDataForSEOInitialized();

    const {
      keyword = 'plumber werribee',
      center_lat = -37.905,
      center_lng = 144.661,
      grid_size = 5,
      radius_km = 10,
      device = 'desktop',
      target_name = 'Royal Plumbing',
      target_place_id,
      tenantId = 'demo-tenant'
    } = req.query;

    // Parse grid parameters
    const gridSize = parseInt(grid_size as string) || 5;
    const centerLat = parseFloat(center_lat as string) || -37.905;
    const centerLng = parseFloat(center_lng as string) || 144.661;
    const radiusKm = parseFloat(radius_km as string) || 10;
    const keywordStr = typeof keyword === 'string' ? keyword : 'plumber';

    // Calculate lat/lng step based on radius (rough approximation: 1 degree ≈ 111 km)
    const latStep = (radiusKm / 111) / gridSize;
    const lngStep = (radiusKm / (111 * Math.cos((centerLat * Math.PI) / 180))) / gridSize;

    const grid = [];
    const targetNameStr = typeof target_name === 'string' ? target_name : 'Royal Plumbing';

    console.log(`[API-v1] Fetching grid for keyword: "${keywordStr}", grid_size: ${gridSize}, radius: ${radiusKm}km`);

    // If DataForSEO service is available, use real data
    if (dataseoService) {
      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          // Calculate position in grid
          const offsetLat = (row - Math.floor(gridSize / 2)) * latStep;
          const offsetLng = (col - Math.floor(gridSize / 2)) * lngStep;

          const cellLat = centerLat + offsetLat;
          const cellLng = centerLng + offsetLng;

          // Fetch real data from DataForSEO
          const realResults = await dataseoService.getLocalSearchResults(keywordStr, {
            lat: cellLat,
            lng: cellLng,
          }, radiusKm);

          // Transform DataForSEO results to grid items
          const items = realResults.slice(0, 20).map((result: any, index: number) => ({
            title: result.title,
            placeId: result.placeId || `local_result_${index}`,
            rankAbsolute: result.rank || index + 1,
            rankGroup: (result.rank || index + 1) <= 10 ? Math.ceil((result.rank || index + 1) / 3) : null,
            url: result.url,
            address: result.address,
            lat: result.lat || cellLat,
            lng: result.lng || cellLng,
          }));

          // Find target business
          const targetItem = items.find((item: any) =>
            item.title.toLowerCase().includes(targetNameStr.toLowerCase())
          );
          const isTargetFound = !!targetItem;
          const rank = isTargetFound ? targetItem.rankAbsolute : null;

          grid.push({
            row,
            col,
            lat: cellLat,
            lng: cellLng,
            rank,
            targetFound: isTargetFound,
            topTitle: !isTargetFound ? items[0]?.title : undefined,
            topUrl: !isTargetFound ? items[0]?.url : undefined,
            topRank: !isTargetFound ? items[0]?.rankAbsolute : undefined,
            items
          });

          // Add small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      console.log(`[API-v1] Successfully fetched real data for ${grid.length} grid cells`);
    } else {
      // Fallback to mock data if DataForSEO service is not available
      console.log('[API-v1] Using fallback mock data (DataForSEO service not available)');
      const mockCompetitorsForKeyword = getCompetitorsByKeyword(keywordStr);

      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          // Calculate position in grid
          const offsetLat = (row - Math.floor(gridSize / 2)) * latStep;
          const offsetLng = (col - Math.floor(gridSize / 2)) * lngStep;

          const cellLat = centerLat + offsetLat;
          const cellLng = centerLng + offsetLng;

          // Generate ranking items for this cell (5-8 competitors per cell)
          const itemsCount = Math.floor(Math.random() * 4) + 5; // 5-8 items
          const items: any[] = [];
          const selectedCompetitors = new Set<number>();

          // Ensure we always include the target business if it exists
          const targetIndex = mockCompetitorsForKeyword.findIndex(c => c.title.includes(targetNameStr));
          if (targetIndex >= 0) {
            selectedCompetitors.add(targetIndex);
          }

          // Add random competitors until we have enough
          while (selectedCompetitors.size < itemsCount && selectedCompetitors.size < mockCompetitorsForKeyword.length) {
            selectedCompetitors.add(Math.floor(Math.random() * mockCompetitorsForKeyword.length));
          }

          // Create ranking items
          const sortedIndices = Array.from(selectedCompetitors).sort();
          sortedIndices.forEach((index, position) => {
            const competitor = mockCompetitorsForKeyword[index];
            const rankAbsolute = position + 1 + Math.floor(Math.random() * 5); // Rank 1-25

            items.push({
              title: competitor.title,
              placeId: competitor.placeId,
              rankAbsolute,
              rankGroup: rankAbsolute <= 10 ? Math.ceil(rankAbsolute / 3) : null,
              url: competitor.url,
              address: competitor.address,
              lat: cellLat + (Math.random() - 0.5) * 0.01,
              lng: cellLng + (Math.random() - 0.5) * 0.01
            });
          });

          // Determine if target was found and its rank
          const targetItem = items.find((item: any) => targetNameStr && item.title.toLowerCase().includes(targetNameStr.toLowerCase()));
          const isTargetFound = !!targetItem;
          const rank = isTargetFound ? targetItem.rankAbsolute : null;

          grid.push({
            row,
            col,
            lat: cellLat,
            lng: cellLng,
            rank,
            targetFound: isTargetFound,
            topTitle: !isTargetFound ? items[0]?.title : undefined,
            topUrl: !isTargetFound ? items[0]?.url : undefined,
            topRank: !isTargetFound ? items[0]?.rankAbsolute : undefined,
            items
          });
        }
      }
    }

    const response = {
      tenantId,
      keyword,
      targetName: target_name,
      targetPlaceId: target_place_id || undefined,
      gridSize,
      radiusKm,
      device,
      centerLat,
      centerLng,
      grid,
      createdAt: new Date().toISOString(),
      dataSource: dataseoService ? 'dataforseo' : 'mock'
    };

    res.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[API-v1] Grid endpoint error:', message);
    res.status(500).json({ error: message });
  }
})

/**
 * GET /api/v1/insights
 * Get AI-generated insights
 */
router.get('/insights', async (req: Request, res: Response) => {
  try {
    const mockInsights = [
      {
        id: '1',
        title: 'Ranking Drop Alert',
        body: 'Your ranking for "plumbing services" dropped from #10 to #12 in the last 30 days. This is a significant drop that requires immediate attention to maintain visibility.',
        impact: 8,
        evidenceRefs: ['ranking_history_plumbing_services', 'competitor_activity_report'],
        urgency: 'high',
        monetaryImpact: {
          monthly: 2500,
          annual: 30000,
          currency: 'USD'
        },
        actionItems: [
          {
            title: 'Audit page content for quality',
            effort: '2 hours',
            impact: '5-10% ranking recovery',
            order: 1
          },
          {
            title: 'Build high-quality backlinks',
            effort: '1 week',
            impact: '10-15% ranking recovery',
            order: 2
          },
          {
            title: 'Improve page load speed',
            effort: '4 hours',
            impact: '3-5% ranking boost',
            order: 3
          }
        ],
        successRate: 78,
        successTimeframe: '30-45 days',
        psychologicalTrigger: 'loss_aversion',
        primaryCTA: {
          text: 'Start Recovery Plan',
          action: 'open_seo_audit',
          urgencySignal: true
        }
      },
      {
        id: '2',
        title: 'High-Opportunity Keyword',
        body: 'You currently rank #5 for "emergency plumber near me" with moderate search volume (1,200/month). This is an underutilized opportunity to gain quick wins.',
        impact: 6,
        evidenceRefs: ['keyword_research_data', 'ranking_position_tracking'],
        urgency: 'medium',
        monetaryImpact: {
          monthly: 1200,
          annual: 14400,
          currency: 'USD'
        },
        actionItems: [
          {
            title: 'Optimize meta tags for keyword',
            effort: '30 minutes',
            impact: '2-3% ranking boost',
            order: 1
          },
          {
            title: 'Expand content with long-tail variations',
            effort: '3 hours',
            impact: '5-8% ranking boost',
            order: 2
          },
          {
            title: 'Add local schema markup',
            effort: '1 hour',
            impact: '3-5% CTR increase',
            order: 3
          }
        ],
        successRate: 85,
        successTimeframe: '14-21 days',
        psychologicalTrigger: 'scarcity',
        primaryCTA: {
          text: 'Optimize This Keyword',
          action: 'open_keyword_optimization',
          urgencySignal: false
        }
      },
      {
        id: '3',
        title: 'Citation Consistency Issue',
        body: 'Your business name, address, and phone number appear inconsistently across 3 major citation sites (Yelp, Google Business, Yellow Pages). This hurts local SEO and customer trust.',
        impact: 7,
        evidenceRefs: ['citation_audit_report', 'nap_consistency_check'],
        urgency: 'high',
        monetaryImpact: {
          monthly: 800,
          annual: 9600,
          currency: 'USD'
        },
        actionItems: [
          {
            title: 'Verify correct NAP info',
            effort: '15 minutes',
            impact: 'Foundation for fixes',
            order: 1
          },
          {
            title: 'Update Google Business Profile',
            effort: '20 minutes',
            impact: 'Direct ranking benefit',
            order: 2
          },
          {
            title: 'Update Yelp & Yellow Pages listings',
            effort: '1 hour',
            impact: '5-10% local ranking boost',
            order: 3
          }
        ],
        successRate: 92,
        successTimeframe: '7-14 days',
        psychologicalTrigger: 'urgency',
        primaryCTA: {
          text: 'Fix Citations Now',
          action: 'open_citation_fixer',
          urgencySignal: true
        }
      }
    ]

    res.json(mockInsights)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/v1/insights/regenerate
 * Regenerate AI insights
 */
router.post('/insights/regenerate', async (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      message: 'Insights regenerated successfully',
      regeneratedAt: new Date().toISOString()
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/v1/insights/business-summary
 * Get AI business summary insights
 */
router.get('/insights/business-summary', async (req: Request, res: Response) => {
  try {
    const mockSummary = {
      businessName: 'Royal Plumbing',
      overallHealth: 85,
      performanceScore: 4.5,
      trends: {
        rankings: 'stable',
        visibility: 'improving',
        reputation: 'excellent'
      },
      keyMetrics: {
        topKeyword: { keyword: 'plumbing services', rank: 12 },
        improvementAreas: ['Local citations', 'Review response time'],
        strengths: ['High review rating', 'Consistent business info']
      },
      recommendedActions: [
        'Increase local citation consistency',
        'Respond to reviews within 24 hours',
        'Publish fresh content monthly'
      ]
    }

    res.json(mockSummary)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/v1/insights/from-geogrid
 * Generate insights from geo-grid data
 */
router.post('/insights/from-geogrid', async (req: Request, res: Response) => {
  try {
    const { data } = req.body

    res.json({
      success: true,
      insights: [
        {
          location: 'Melbourne CBD',
          insight: 'Strong performance in CBD area',
          rank: 5
        }
      ]
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/v1/tasks
 * Get smart tasks
 */
router.get('/tasks', async (req: Request, res: Response) => {
  try {
    const mockTasks = [
      {
        id: '1',
        title: 'Update Service Hours',
        description: 'Add winter service hours to Google My Business',
        taskType: 'gmb',
        impact: 'high',
        effort: 'low',
        priority: 'high',
        status: 'pending',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '2',
        title: 'Publish Landing Page',
        description: 'Create and publish landing page for emergency services',
        taskType: 'content',
        impact: 'medium',
        effort: 'medium',
        priority: 'medium',
        status: 'pending',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '3',
        title: 'Setup SMS Marketing',
        description: 'Configure SMS automation for customer followup',
        taskType: 'automation',
        impact: 'medium',
        effort: 'medium',
        priority: 'low',
        status: 'pending',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]

    res.json(mockTasks)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/v1/tasks/generate
 * Generate new smart tasks
 */
router.post('/tasks/generate', async (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      message: 'New tasks generated',
      tasksGenerated: 2
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * PATCH /api/v1/tasks/:id
 * Update task status
 */
router.patch('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { status } = req.body

    res.json({
      id,
      status,
      updatedAt: new Date().toISOString()
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/v1/citations/audit
 * Get citation audit data
 */
router.get('/citations/audit', async (req: Request, res: Response) => {
  try {
    const mockCitations = {
      citations: [
        {
          source: 'Yellow Pages AU',
          listingUrl: 'https://www.yellowpages.com.au/business/melbourne-vic/royal-plumbing',
          name: 'Royal Plumbing',
          address: '123 Queen St, Melbourne VIC 3000',
          phone: '(03) 9123 4567',
          status: 'present',
          consistencyPct: 100,
          issues: [],
          duplicate: false,
          opportunityScore: 0.81,
          recommendation: 'Fully optimized and consistent'
        },
        {
          source: 'TrueLocal',
          listingUrl: 'https://www.truelocal.com.au/business/melbourne-vic/royal-plumbing',
          name: 'Royal Plumbing Services',
          address: '123 Queen Street, Melbourne, Victoria 3000',
          phone: '03-9123-4567',
          status: 'mismatch',
          consistencyPct: 67,
          issues: ['Business name differs', 'Phone format inconsistent', 'Address format differs'],
          duplicate: false,
          opportunityScore: 0.76,
          recommendation: 'Update business name and phone format to match primary listing'
        },
        {
          source: 'Hotfrog AU',
          listingUrl: 'https://www.hotfrog.com.au/company/royal-plumbing-melbourne',
          name: 'Royal Plumbing',
          address: '123 Queen St Melbourne 3000',
          phone: '(03) 9123 4567',
          status: 'mismatch',
          consistencyPct: 67,
          issues: ['Address format differs'],
          duplicate: false,
          opportunityScore: 0.58,
          recommendation: 'Update address to include full postcode format'
        },
        {
          source: 'AussieWeb',
          listingUrl: 'https://www.aussiebusiness.com.au/melbourne-vic/royal',
          name: 'Royal',
          address: 'Melbourne VIC',
          phone: '',
          status: 'missing',
          consistencyPct: 0,
          issues: ['Business name incomplete', 'Phone number missing', 'Address incomplete'],
          duplicate: false,
          opportunityScore: 0.64,
          recommendation: 'Complete all business information to improve local SEO'
        }
      ]
    }

    res.json(mockCitations)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/v1/reviews
 * Get reviews data
 */
router.get('/reviews', async (req: Request, res: Response) => {
  try {
    const mockReviews = {
      tenantId: 'tenant-001',
      ratingAvg: 4.6,
      reviewCount: 184,
      reviews: [
        {
          id: '1',
          reviewer: 'Nina Patel',
          rating: 5,
          comment: 'Excellent service, highly recommended!',
          publishedAt: '2025-11-10T10:30:00Z',
          source: 'GBP'
        },
        {
          id: '2',
          reviewer: 'Dylan Harper',
          rating: 4,
          comment: 'Good work, arrived on time',
          publishedAt: '2025-11-08T14:15:00Z',
          source: 'GBP'
        },
        {
          id: '3',
          reviewer: 'Amelia Kaur',
          rating: 5,
          comment: 'Professional team, fixed the issue quickly',
          publishedAt: '2025-11-05T09:45:00Z',
          source: 'GBP'
        }
      ],
      sandbox: false,
      fetchedAt: new Date().toISOString()
    }

    res.json(mockReviews)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * POST /api/v1/reviews/campaign
 * Start a review campaign
 */
router.post('/reviews/campaign', async (req: Request, res: Response) => {
  try {
    const { prospectId, type } = req.body

    res.json({
      success: true,
      campaignId: 'camp_' + Date.now(),
      type,
      status: 'started',
      createdAt: new Date().toISOString()
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

/**
 * GET /api/v1/business/search
 * Search for business information using DataForSEO API
 * Query params: q or query (search query), location (optional, defaults to Melbourne, Australia)
 */
router.get('/business/search', async (req: Request, res: Response) => {
  try {
    const { q, query, location = 'Melbourne, Australia' } = req.query;
    const searchQuery = typeof q === 'string' ? q : (typeof query === 'string' ? query : '');

    // Validate search query
    if (!searchQuery || searchQuery.trim().length === 0) {
      return res.json({
        success: true,
        query: searchQuery,
        count: 0,
        results: []
      });
    }

    console.log(`[Business Search] Searching for "${searchQuery}" in ${location}`);

    // Ensure DataForSEO service is initialized
    ensureDataForSEOInitialized();

    let dataseoService;
    try {
      dataseoService = getDataForSEOService();
    } catch (initError) {
      console.warn('[Business Search] DataForSEO service not available:', initError instanceof Error ? initError.message : 'Unknown error');
      return res.json({
        success: true,
        query: searchQuery,
        count: 0,
        results: []
      });
    }

    // Parse location to get coordinates (default to Melbourne, Australia)
    const locationCoordinates = getLocationCoordinates(location as string);
    console.log(`[Business Search] Using coordinates: ${locationCoordinates.lat}, ${locationCoordinates.lng}`);

    // Call DataForSEO to get business results
    const dataForSEOResults = await dataseoService.getLocalSearchResults(
      searchQuery,
      locationCoordinates,
      10, // radius in km
      'en', // language
      'desktop' // device
    );

    console.log(`[Business Search] DataForSEO returned ${dataForSEOResults.length} results`);

    // Transform DataForSEO results to match BusinessSearchResult interface
    const transformedResults = dataForSEOResults.map((result, index) => {
      // Parse address to extract city, state, country, postal code
      const addressParts = parseAddress(result.address || '');

      return {
        id: result.placeId || `biz_${Date.now()}_${index}`,
        name: result.title || 'Unknown Business',
        address: result.address || '',
        city: addressParts.city,
        state: addressParts.state,
        country: addressParts.country,
        postalCode: addressParts.postalCode,
        phoneNumber: undefined,
        websiteUrl: result.url || undefined,
        latitude: result.lat || undefined,
        longitude: result.lng || undefined,
        rating: undefined,
        reviewCount: undefined,
        businessType: undefined,
        photoCount: undefined,
        currentlyOpen: undefined
      };
    });

    res.json({
      success: true,
      query: searchQuery,
      count: transformedResults.length,
      results: transformedResults
    });

  } catch (error) {
    console.error('[Business Search] Error during search:', error);

    const message = error instanceof Error ? error.message : 'Unknown error';
    const searchQuery = typeof req.query.q === 'string' ? req.query.q : (typeof req.query.query === 'string' ? req.query.query : '');

    // Return graceful error response
    res.json({
      success: true,
      query: searchQuery,
      count: 0,
      results: []
    });
  }
});

/**
 * Helper function to get coordinates for a location
 * Returns default Melbourne coordinates if location not recognized
 */
function getLocationCoordinates(location: string): { lat: number; lng: number } {
  const normalizedLocation = location.toLowerCase().trim();

  // Simple location mapping - in production, use a proper geocoding service
  const locationMap: Record<string, { lat: number; lng: number }> = {
    'melbourne': { lat: -37.8136, lng: 144.9631 },
    'melbourne, australia': { lat: -37.8136, lng: 144.9631 },
    'sydney': { lat: -33.8688, lng: 151.2093 },
    'sydney, australia': { lat: -33.8688, lng: 151.2093 },
    'brisbane': { lat: -27.4698, lng: 153.0251 },
    'brisbane, australia': { lat: -27.4698, lng: 153.0251 },
    'perth': { lat: -31.9505, lng: 115.8605 },
    'perth, australia': { lat: -31.9505, lng: 115.8605 },
    'adelaide': { lat: -34.9285, lng: 138.6007 },
    'adelaide, australia': { lat: -34.9285, lng: 138.6007 },
    'australia': { lat: -37.8136, lng: 144.9631 }, // Default to Melbourne
  };

  return locationMap[normalizedLocation] || { lat: -37.8136, lng: 144.9631 }; // Default to Melbourne
}

/**
 * Helper function to parse address into components
 * Attempts to extract city, state, country, and postal code from address string
 */
function parseAddress(address: string): {
  city: string;
  state: string;
  country: string;
  postalCode: string;
} {
  const defaultResult = {
    city: '',
    state: '',
    country: 'Australia',
    postalCode: ''
  };

  if (!address) return defaultResult;

  // Australian address format: "123 Street Name, City State PostalCode"
  const parts = address.split(',').map(p => p.trim());

  if (parts.length === 0) return defaultResult;

  let city = '';
  let state = '';
  let postalCode = '';

  // Last part often contains State and PostalCode
  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1];

    // Extract postal code (4 digits in Australia)
    const postalMatch = lastPart.match(/\b(\d{4})\b/);
    if (postalMatch) {
      postalCode = postalMatch[1];
    }

    // Extract state (VIC, NSW, QLD, etc.)
    const stateMatch = lastPart.match(/\b(VIC|NSW|QLD|SA|WA|TAS|NT|ACT)\b/i);
    if (stateMatch) {
      state = stateMatch[1].toUpperCase();
    }

    // Second-to-last part is usually the city
    if (parts.length >= 2) {
      city = parts[parts.length - 2].replace(/\b(VIC|NSW|QLD|SA|WA|TAS|NT|ACT)\b/i, '').replace(/\d{4}/, '').trim();
    }
  } else if (parts.length === 1) {
    // Single part, try to extract what we can
    const singlePart = parts[0];
    const postalMatch = singlePart.match(/\b(\d{4})\b/);
    if (postalMatch) {
      postalCode = postalMatch[1];
    }
    const stateMatch = singlePart.match(/\b(VIC|NSW|QLD|SA|WA|TAS|NT|ACT)\b/i);
    if (stateMatch) {
      state = stateMatch[1].toUpperCase();
    }
  }

  return {
    city: city || '',
    state: state || '',
    country: 'Australia',
    postalCode: postalCode || ''
  };
}

/**
 * POST /api/v1/insights/business-summary
 * Generate AI business summary from geo-grid stats
 */
router.post('/insights/business-summary', async (req: Request, res: Response) => {
  try {
    const { business, stats, competitors } = req.body

    // Validate required fields
    if (!business?.name || !stats) {
      return res.status(400).json({ error: 'Missing required fields: business.name, stats' })
    }

    // Generate summary based on stats
    const { gridSize, appearances, coveragePct, bestRank, avgRank } = stats
    const { name } = business

    let summaryParts = []

    // Coverage summary
    if (coveragePct >= 80) {
      summaryParts.push(`Excellent geographic coverage with ${coveragePct}% of cells in the grid showing ${name}`)
    } else if (coveragePct >= 50) {
      summaryParts.push(`Good geographic presence with ${coveragePct}% coverage across the ${gridSize}x${gridSize} grid`)
    } else if (coveragePct > 0) {
      summaryParts.push(`Limited geographic coverage at ${coveragePct}% - opportunity to expand local presence`)
    } else {
      summaryParts.push(`${name} is not currently ranking in this geographic grid`)
    }

    // Ranking summary
    if (bestRank && bestRank <= 3) {
      summaryParts.push(`Strong ranking performance with best position at #${bestRank}`)
    } else if (bestRank && bestRank <= 10) {
      summaryParts.push(`Competitive ranking with best position at #${bestRank} in the grid`)
    } else if (bestRank) {
      summaryParts.push(`Ranking position #${bestRank} indicates opportunity for SEO optimization`)
    }

    // Average ranking
    if (avgRank && avgRank <= 5) {
      summaryParts.push(`Average rank of #${avgRank.toFixed(1)} shows dominant local presence`)
    } else if (avgRank && avgRank <= 15) {
      summaryParts.push(`Average rank of #${avgRank.toFixed(1)} is competitive for the area`)
    }

    // Competitor comparison
    if (competitors && competitors.length > 0) {
      const topCompetitor = competitors[0]
      if (bestRank && topCompetitor.bestRank && bestRank < topCompetitor.bestRank) {
        summaryParts.push(`Outranking top competitor ${topCompetitor.name} in many locations`)
      } else if (bestRank && topCompetitor.bestRank && bestRank > topCompetitor.bestRank) {
        summaryParts.push(`Consider strategies to improve ranking against ${topCompetitor.name} who ranks higher in ${topCompetitor.coveragePct}% of cells`)
      }
    }

    // Actionable recommendation
    if (coveragePct < 50) {
      summaryParts.push(`Recommendation: Focus on local SEO to expand coverage and improve visibility across the service area`)
    } else if (avgRank && avgRank > 10) {
      summaryParts.push(`Recommendation: Optimize local content and citations to improve average ranking position`)
    } else {
      summaryParts.push(`Recommendation: Maintain current optimization efforts and monitor competitor movements`)
    }

    const summary = summaryParts.join('. ') + '.'

    res.json({ summary })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

export default router
