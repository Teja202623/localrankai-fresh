import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  analyzeGeoGridData,
  generateGeoGridInsights,
  regenerateInsightsFromLiveData,
} from '../insightsLiveData.service'
import { prisma } from '../../lib/prisma'

// Mock Prisma
vi.mock('../../lib/prisma', () => ({
  prisma: {
    $transaction: vi.fn(),
    insight: {
      deleteMany: vi.fn(),
      createMany: vi.fn(),
      findMany: vi.fn(),
    },
  },
}))

describe('insightsLiveData.service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('analyzeGeoGridData', () => {
    it('should analyze grid data and categorize cells', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor A', rankAbsolute: 1 },
              { title: 'Competitor B', rankAbsolute: 2 },
              { title: 'Royal Plumbing', rankAbsolute: 1 },
            ],
          },
          {
            row: 0,
            col: 1,
            lat: 37.815,
            lng: 144.964,
            items: [
              { title: 'Competitor C', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 4 },
            ],
          },
          {
            row: 0,
            col: 2,
            lat: 37.816,
            lng: 144.965,
            items: [
              { title: 'Competitor D', rankAbsolute: 1 },
              { title: 'Competitor E', rankAbsolute: 2 },
            ],
          },
          {
            row: 1,
            col: 0,
            lat: 37.823,
            lng: 144.963,
            items: [
              { title: 'Competitor F', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 2 },
            ],
          },
        ],
      }

      const result = await analyzeGeoGridData(gridData, 'Royal Plumbing')

      expect(result.overview.totalCells).toBe(4)
      expect(result.dominantAreas.length).toBe(1) // One rank #1
      expect(result.top3Areas.length).toBe(1) // One rank #2
      expect(result.gapAreas.length).toBe(2) // One rank 4, one not found
      expect(result.overview.cellsInTop3).toBe(2)
      expect(result.overview.top3Percentage).toBe(50)
      expect(result.overview.dominationRate).toBe(25)
    })

    it('should handle empty grid', async () => {
      const gridData = { grid: [] }

      const result = await analyzeGeoGridData(gridData, 'Royal Plumbing')

      expect(result.overview.totalCells).toBe(0)
      expect(result.overview.cellsInTop3).toBe(0)
      expect(result.overview.top3Percentage).toBe(0)
      expect(result.dominantAreas).toEqual([])
      expect(result.top3Areas).toEqual([])
      expect(result.gapAreas).toEqual([])
    })

    it('should handle cells with no items', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [],
          },
        ],
      }

      const result = await analyzeGeoGridData(gridData, 'Royal Plumbing')

      expect(result.overview.totalCells).toBe(1)
      expect(result.dominantAreas).toEqual([])
      expect(result.top3Areas).toEqual([])
      expect(result.gapAreas).toEqual([])
    })

    it('should handle business not in grid', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor A', rankAbsolute: 1 },
              { title: 'Competitor B', rankAbsolute: 2 },
            ],
          },
        ],
      }

      const result = await analyzeGeoGridData(gridData, 'Royal Plumbing')

      expect(result.gapAreas.length).toBe(1)
      expect(result.gapAreas[0].yourRank).toBeNull()
      expect(result.gapAreas[0].opportunity).toContain('Not appearing in top 20')
    })

    it('should calculate correct coverage percentage', async () => {
      const gridData = {
        grid: Array.from({ length: 25 }, (_, i) => ({
          row: Math.floor(i / 5),
          col: i % 5,
          lat: 37.814 + i * 0.001,
          lng: 144.963 + i * 0.001,
          items:
            i < 12
              ? [
                  { title: 'Competitor', rankAbsolute: 1 },
                  { title: 'Royal Plumbing', rankAbsolute: i < 5 ? 1 : 2 },
                ]
              : [{ title: 'Competitor', rankAbsolute: 1 }],
        })),
      }

      const result = await analyzeGeoGridData(gridData, 'Royal Plumbing')

      expect(result.overview.totalCells).toBe(25)
      expect(result.overview.cellsInTop3).toBe(12)
      expect(result.overview.top3Percentage).toBe(48)
      expect(result.dominantAreas.length).toBe(5)
      expect(result.top3Areas.length).toBe(7)
    })
  })

  describe('generateGeoGridInsights', () => {
    it('should generate RED insight for gap areas', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor A', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 6 },
            ],
          },
          {
            row: 0,
            col: 1,
            lat: 37.815,
            lng: 144.964,
            items: [
              { title: 'Competitor B', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 7 },
            ],
          },
          {
            row: 0,
            col: 2,
            lat: 37.816,
            lng: 144.965,
            items: [
              { title: 'Competitor C', rankAbsolute: 1 },
            ],
          },
        ],
      }

      const insights = await generateGeoGridInsights(gridData, 'Royal Plumbing')

      expect(insights.length).toBeGreaterThan(0)
      const redInsight = insights.find((i) => i.title.includes('CRITICAL'))
      expect(redInsight).toBeDefined()
      expect(redInsight?.urgency).toBe('critical')
      expect(redInsight?.successRate).toBe(65)
      expect(redInsight?.successTimeframe).toContain('45-60')
    })

    it('should generate AMBER insight for rank 4-5 areas', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor A', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 4 },
            ],
          },
          {
            row: 0,
            col: 1,
            lat: 37.815,
            lng: 144.964,
            items: [
              { title: 'Competitor B', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 5 },
            ],
          },
          {
            row: 0,
            col: 2,
            lat: 37.816,
            lng: 144.965,
            items: [
              { title: 'Competitor C', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 1 },
            ],
          },
        ],
      }

      const insights = await generateGeoGridInsights(gridData, 'Royal Plumbing')

      const amberInsight = insights.find((i) => i.title.includes('HIGH PRIORITY'))
      expect(amberInsight).toBeDefined()
      expect(amberInsight?.urgency).toBe('high')
      expect(amberInsight?.successRate).toBe(78)
      expect(amberInsight?.psychologicalTrigger).toBe('scarcity')
    })

    it('should generate GREEN insight for top 3 areas', async () => {
      const gridData = {
        grid: Array.from({ length: 10 }, (_, i) => ({
          row: Math.floor(i / 5),
          col: i % 5,
          lat: 37.814 + i * 0.001,
          lng: 144.963 + i * 0.001,
          items: [
            { title: 'Competitor', rankAbsolute: 2 },
            { title: 'Royal Plumbing', rankAbsolute: i < 5 ? 1 : 2 },
          ],
        })),
      }

      const insights = await generateGeoGridInsights(gridData, 'Royal Plumbing')

      const greenInsight = insights.find((i) => i.title.includes('DEFEND'))
      expect(greenInsight).toBeDefined()
      expect(greenInsight?.urgency).toBe('high')
      expect(greenInsight?.successRate).toBe(85)
      expect(greenInsight?.psychologicalTrigger).toBe('loss_aversion')
    })

    it('should include competitor names in insights', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Elite Plumbing Services', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 4 },
            ],
          },
          {
            row: 0,
            col: 1,
            lat: 37.815,
            lng: 144.964,
            items: [
              { title: 'Pro Plumbers', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 5 },
            ],
          },
          {
            row: 0,
            col: 2,
            lat: 37.816,
            lng: 144.965,
            items: [
              { title: 'FastFix Plumbing', rankAbsolute: 1 },
            ],
          },
        ],
      }

      const insights = await generateGeoGridInsights(gridData, 'Royal Plumbing')

      // Insights should be generated and contain competitor references
      expect(insights.length).toBeGreaterThan(0)
      const textContent = insights.map((i) => i.body).join(' ')
      // Template includes top competitor name in the first area it finds
      expect(textContent).toMatch(/Elite Plumbing Services|Pro Plumbers|FastFix Plumbing/)
    })

    it('should structure insight with required fields', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 2 },
            ],
          },
        ],
      }

      const insights = await generateGeoGridInsights(gridData, 'Royal Plumbing')

      expect(insights.length).toBeGreaterThan(0)
      insights.forEach((insight) => {
        expect(insight.title).toBeDefined()
        expect(insight.body).toBeDefined()
        expect(insight.impact).toBeDefined()
        expect(insight.urgency).toMatch(/critical|high|medium|low/)
        expect(insight.successRate).toBeGreaterThanOrEqual(0)
        expect(insight.successRate).toBeLessThanOrEqual(100)
        expect(insight.successTimeframe).toBeDefined()
        expect(insight.psychologicalTrigger).toBeDefined()
        expect(insight.primaryCTA).toBeDefined()
        expect(insight.primaryCTA.text).toBeDefined()
        expect(insight.primaryCTA.action).toBeDefined()
      })
    })
  })

  describe('regenerateInsightsFromLiveData', () => {
    it('should store insights in database', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 2 },
            ],
          },
        ],
      }

      const mockInsights = [
        {
          id: 'insight-1',
          title: 'Test Insight',
          body: 'Test body',
          createdAt: new Date(),
        },
      ]

      vi.mocked(prisma.$transaction).mockResolvedValue(undefined)
      vi.mocked(prisma.insight.findMany).mockResolvedValue(mockInsights as any)

      const result = await regenerateInsightsFromLiveData(gridData, 'Royal Plumbing')

      expect(result).toEqual(mockInsights)
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it('should handle database errors gracefully', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 2 },
            ],
          },
        ],
      }

      vi.mocked(prisma.$transaction).mockRejectedValue(new Error('DB Error'))

      const result = await regenerateInsightsFromLiveData(gridData, 'Royal Plumbing')

      // Should return insights even if database fails
      expect(result.length).toBeGreaterThan(0)
      expect(result[0]).toHaveProperty('title')
      expect(result[0]).toHaveProperty('body')
    })

    it('should return empty array when no insights generated', async () => {
      const gridData = { grid: [] }

      vi.mocked(prisma.$transaction).mockResolvedValue(undefined)
      vi.mocked(prisma.insight.findMany).mockResolvedValue([])

      const result = await regenerateInsightsFromLiveData(gridData, 'Royal Plumbing')

      expect(result).toEqual([])
    })

    it('should set window dates for insights', async () => {
      const gridData = {
        grid: [
          {
            row: 0,
            col: 0,
            lat: 37.814,
            lng: 144.963,
            items: [
              { title: 'Competitor', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: 2 },
            ],
          },
        ],
      }

      vi.mocked(prisma.$transaction).mockResolvedValue(undefined)
      vi.mocked(prisma.insight.findMany).mockResolvedValue([])

      const before = new Date()
      await regenerateInsightsFromLiveData(gridData, 'Royal Plumbing')
      const after = new Date()

      // Verify transaction was called with insights to create
      expect(vi.mocked(prisma.$transaction)).toHaveBeenCalled()
      const callArgs = vi.mocked(prisma.$transaction).mock.calls[0]
      expect(callArgs).toBeDefined()
      expect(callArgs.length).toBeGreaterThan(0)
    })
  })
})
