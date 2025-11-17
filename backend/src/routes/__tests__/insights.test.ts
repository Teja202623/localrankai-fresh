import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import express from 'express'
import apiV1Router from '../api-v1'

// Mock the insights service
vi.mock('../../services/insightsLiveData.service', () => ({
  regenerateInsightsFromLiveData: vi.fn(async () => [
    {
      id: '1',
      title: '🔴 CRITICAL: 5 Areas Need Immediate Attention',
      body: 'Critical insight body',
      impact: '5',
      urgency: 'critical',
      successRate: 65,
      successTimeframe: '45-60 days',
      psychologicalTrigger: 'urgency',
      primaryCTA: {
        text: '🚨 Start Recovery Plan',
        action: 'claim-territory',
        urgencySignal: true,
      },
      createdAt: new Date(),
    },
    {
      id: '2',
      title: '🟠 HIGH PRIORITY: 3 Areas Ranking 4-5',
      body: 'Amber insight body',
      impact: '4',
      urgency: 'high',
      successRate: 78,
      successTimeframe: '21-30 days',
      psychologicalTrigger: 'scarcity',
      primaryCTA: {
        text: '⚡ Optimize to Top 3',
        action: 'expand-dominance',
        urgencySignal: true,
      },
      createdAt: new Date(),
    },
    {
      id: '3',
      title: '🟢 DEFEND: 17 Areas Where You Own Top 3',
      body: 'Green insight body',
      impact: '4',
      urgency: 'high',
      successRate: 85,
      successTimeframe: 'Ongoing',
      psychologicalTrigger: 'loss_aversion',
      primaryCTA: {
        text: '🛡️ Protect Position',
        action: 'defend-position',
        urgencySignal: false,
      },
      createdAt: new Date(),
    },
  ]),
}))

describe('POST /api/v1/insights/from-geogrid', () => {
  let app: express.Application

  beforeEach(() => {
    app = express()
    app.use(express.json({ limit: '10mb' }))
    app.use('/api/v1', apiV1Router)
  })

  it('should accept large geo-grid payload and return insights', async () => {
    // Create a realistic large geo-grid payload
    const largeGridData = {
      tenantId: 'tenant-1',
      keyword: 'plumbing',
      targetName: 'Royal Plumbing',
      targetPlaceId: 'place-123',
      gridSize: 5,
      radiusKm: 5,
      device: 'desktop',
      centerLat: 37.814,
      centerLng: 144.963,
      grid: Array.from({ length: 25 }, (_, i) => ({
        row: Math.floor(i / 5),
        col: i % 5,
        lat: 37.814 + Math.random() * 0.1,
        lng: 144.963 + Math.random() * 0.1,
        rank: Math.floor(Math.random() * 20) || null,
        targetFound: Math.random() > 0.3,
        topTitle: 'Top Competitor',
        topUrl: 'https://competitor.com',
        topRank: Math.floor(Math.random() * 5) + 1,
        items: Array.from({ length: 5 }, (_, j) => ({
          title: `Competitor ${j}`,
          placeId: `place-${j}`,
          rankAbsolute: j + 1,
          url: `https://competitor${j}.com`,
          address: `${100 + j} Main St`,
        })),
      })),
      createdAt: new Date().toISOString(),
    }

    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: largeGridData,
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(202)

    expect(response.body.count).toBe(3)
    expect(response.body.insights).toHaveLength(3)
    expect(response.body.insights[0].title).toContain('CRITICAL')
    expect(response.body.insights[1].title).toContain('HIGH PRIORITY')
    expect(response.body.insights[2].title).toContain('DEFEND')
  })

  it('should return 400 when missing gridData', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(400)

    expect(response.body.error).toContain('Missing required fields')
    expect(response.body.required).toContain('gridData')
  })

  it('should return 400 when missing targetBusinessName', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: { grid: [] },
      })
      .expect(400)

    expect(response.body.error).toContain('Missing required fields')
    expect(response.body.required).toContain('targetBusinessName')
  })

  it('should return 400 when both required fields missing', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({})
      .expect(400)

    expect(response.body.error).toContain('Missing required fields')
  })

  it('should handle empty grid data', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: { grid: [] },
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(202)

    expect(response.body.count).toBeDefined()
    expect(response.body.insights).toBeDefined()
  })

  it('should include all insight required fields in response', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: {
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
        },
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(202)

    const insight = response.body.insights[0]
    expect(insight.id).toBeDefined()
    expect(insight.title).toBeDefined()
    expect(insight.body).toBeDefined()
    expect(insight.impact).toBeDefined()
    expect(insight.urgency).toBeDefined()
    expect(insight.successRate).toBeDefined()
    expect(insight.successTimeframe).toBeDefined()
    expect(insight.psychologicalTrigger).toBeDefined()
    expect(insight.primaryCTA).toBeDefined()
    expect(insight.createdAt).toBeDefined()
  })

  it('should handle large JSON payload (near 10MB limit)', async () => {
    // Create a large payload (~8MB to stay safe from limit)
    const largeItems = Array.from({ length: 100 }, (_, i) => ({
      title: `Competitor ${i}`,
      placeId: `place-${i}`,
      rankAbsolute: (i % 20) + 1,
      url: `https://competitor${i}.com/very/long/path/that/takes/up/space`,
      address: `${i * 100} Main Street, City, State ${i}`,
    }))

    const largeGridData = {
      grid: Array.from({ length: 25 }, (_, i) => ({
        row: Math.floor(i / 5),
        col: i % 5,
        lat: 37.814 + i * 0.01,
        lng: 144.963 + i * 0.01,
        rank: (i % 10) || null,
        targetFound: true,
        topTitle: 'Competitor',
        topUrl: 'https://competitor.com',
        topRank: 1,
        items: largeItems,
      })),
    }

    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: largeGridData,
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(202)

    expect(response.body.insights).toBeDefined()
    expect(response.body.insights.length).toBeGreaterThan(0)
  })

  it('should return insights with correct urgency levels', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: {
          grid: Array.from({ length: 25 }, (_, i) => ({
            row: Math.floor(i / 5),
            col: i % 5,
            lat: 37.814 + i * 0.001,
            lng: 144.963 + i * 0.001,
            items: [
              { title: 'Competitor', rankAbsolute: 1 },
              { title: 'Royal Plumbing', rankAbsolute: i < 10 ? 1 : i < 15 ? 4 : 6 },
            ],
          })),
        },
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(202)

    const insights = response.body.insights
    const urgencies = insights.map((i: any) => i.urgency)

    expect(urgencies).toContain('critical')
    expect(urgencies).toContain('high')
  })

  it('should return insights with CTA information', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: {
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
        },
        targetBusinessName: 'Royal Plumbing',
      })
      .expect(202)

    const insights = response.body.insights
    insights.forEach((insight: any) => {
      expect(insight.primaryCTA).toBeDefined()
      expect(insight.primaryCTA.text).toBeDefined()
      expect(insight.primaryCTA.action).toMatch(/claim-territory|expand-dominance|defend-position/)
      expect(insight.primaryCTA.urgencySignal).toBeDefined()
    })
  })

  it('should handle special characters in business name', async () => {
    const response = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: {
          grid: [
            {
              row: 0,
              col: 0,
              lat: 37.814,
              lng: 144.963,
              items: [
                { title: 'Competitor & Co.', rankAbsolute: 1 },
                { title: "O'Reilly's Plumbing (24/7)", rankAbsolute: 2 },
              ],
            },
          ],
        },
        targetBusinessName: "O'Reilly's Plumbing (24/7)",
      })
      .expect(202)

    expect(response.body.insights).toBeDefined()
    expect(response.body.insights.length).toBeGreaterThan(0)
  })

  it('should return proper HTTP status codes', async () => {
    // 202 Accepted for successful async operation
    const successResponse = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({
        gridData: { grid: [] },
        targetBusinessName: 'Royal Plumbing',
      })

    expect(successResponse.status).toBe(202)

    // 400 Bad Request for missing fields
    const badRequest = await request(app)
      .post('/api/v1/insights/from-geogrid')
      .send({})

    expect(badRequest.status).toBe(400)
  })
})
