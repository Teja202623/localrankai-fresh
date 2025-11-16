import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import apiV1Router from '../api-v1.js';
import { DataForSEOService } from '../../services/dataforseo.service.js';

// Mock external services
vi.mock('../../services/dataforseo.service.js');

describe('API v1 Routes - Integration Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/v1', apiV1Router);
  });

  describe('GET /api/v1/rankings', () => {
    it('should return rankings array for valid keyword', async () => {
      const response = await request(app)
        .get('/api/v1/rankings')
        .query({ keyword: 'plumber werribee' });

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should return rankings with correct schema', async () => {
      const response = await request(app)
        .get('/api/v1/rankings')
        .query({ keyword: 'plumber werribee' });

      expect(response.status).toBe(200);
      response.body.forEach((ranking: any) => {
        expect(ranking).toHaveProperty('keyword');
        expect(ranking).toHaveProperty('rank');
        expect(ranking).toHaveProperty('url');
        expect(typeof ranking.keyword).toBe('string');
        expect(typeof ranking.rank).toBe('number');
      });
    });

    it('should support device parameter', async () => {
      const response = await request(app)
        .get('/api/v1/rankings')
        .query({ keyword: 'plumber werribee', device: 'mobile' });

      expect(response.status).toBe(200);
      if (response.body.length > 0) {
        expect(response.body[0]).toHaveProperty('device');
      }
    });

    it('should support location parameter', async () => {
      const response = await request(app)
        .get('/api/v1/rankings')
        .query({ keyword: 'plumber werribee', location: 'Melbourne' });

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should handle missing keyword gracefully', async () => {
      const response = await request(app)
        .get('/api/v1/rankings');

      // Should either return empty array or error
      expect([200, 400]).toContain(response.status);
    });
  });

  describe('GET /api/v1/rankings/grid', () => {
    it('should return GeoGridResponse with valid structure', async () => {
      const response = await request(app)
        .get('/api/v1/rankings/grid')
        .query({
          keyword: 'plumber werribee',
          center_lat: -37.905,
          center_lng: 144.661,
          grid_size: 3,
          radius_km: 5
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('grid');
      expect(Array.isArray(response.body.grid)).toBe(true);
    });

    it('should return GeoGridCell objects with required properties', async () => {
      const response = await request(app)
        .get('/api/v1/rankings/grid')
        .query({
          keyword: 'plumber werribee',
          center_lat: -37.905,
          center_lng: 144.661,
          grid_size: 3,
          radius_km: 5
        });

      expect(response.status).toBe(200);
      response.body.grid.forEach((cell: any) => {
        expect(cell).toHaveProperty('lat');
        expect(cell).toHaveProperty('lng');
        expect(cell).toHaveProperty('row');
        expect(cell).toHaveProperty('col');
        expect(cell).toHaveProperty('rank');
        expect(cell).toHaveProperty('targetFound');
        expect(typeof cell.lat).toBe('number');
        expect(typeof cell.lng).toBe('number');
        expect(typeof cell.row).toBe('number');
        expect(typeof cell.col).toBe('number');
        expect(typeof cell.targetFound).toBe('boolean');
      });
    });

    it('should generate correct grid size', async () => {
      const gridSize = 5;
      const response = await request(app)
        .get('/api/v1/rankings/grid')
        .query({
          keyword: 'test',
          center_lat: -37.905,
          center_lng: 144.661,
          grid_size: gridSize,
          radius_km: 5
        });

      expect(response.status).toBe(200);
      expect(response.body.grid.length).toBe(gridSize * gridSize);
    });

    it('should return metadata about the grid', async () => {
      const response = await request(app)
        .get('/api/v1/rankings/grid')
        .query({
          keyword: 'plumber werribee',
          center_lat: -37.905,
          center_lng: 144.661,
          grid_size: 3,
          radius_km: 5
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('keyword');
      expect(response.body).toHaveProperty('centerLat');
      expect(response.body).toHaveProperty('centerLng');
      expect(response.body).toHaveProperty('gridSize');
      expect(response.body).toHaveProperty('radiusKm');
      expect(response.body).toHaveProperty('device');
      expect(response.body).toHaveProperty('createdAt');
    });
  });

  describe('GET /api/v1/citations/audit', () => {
    it('should return citation audit data', async () => {
      const response = await request(app)
        .get('/api/v1/citations/audit')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('tenantId');
      expect(response.body).toHaveProperty('summary');
      expect(response.body).toHaveProperty('citations');
    });

    it('should validate citation summary schema', async () => {
      const response = await request(app)
        .get('/api/v1/citations/audit')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      const { summary } = response.body;
      expect(summary).toHaveProperty('total');
      expect(summary).toHaveProperty('present');
      expect(summary).toHaveProperty('mismatched');
      expect(summary).toHaveProperty('missing');
      expect(summary).toHaveProperty('avgConsistency');
    });

    it('should validate individual citation schema', async () => {
      const response = await request(app)
        .get('/api/v1/citations/audit')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      if (response.body.citations.length > 0) {
        const citation = response.body.citations[0];
        expect(citation).toHaveProperty('source');
        expect(citation).toHaveProperty('name');
        expect(citation).toHaveProperty('status');
        expect(citation).toHaveProperty('consistencyPct');
      }
    });

    it('should use default tenant if not provided', async () => {
      const response = await request(app)
        .get('/api/v1/citations/audit');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('summary');
    });
  });

  describe('GET /api/v1/reviews', () => {
    it('should return reviews data', async () => {
      const response = await request(app)
        .get('/api/v1/reviews')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('ratingAvg');
      expect(response.body).toHaveProperty('reviewCount');
      expect(response.body).toHaveProperty('reviews');
    });

    it('should validate reviews schema', async () => {
      const response = await request(app)
        .get('/api/v1/reviews')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      expect(typeof response.body.ratingAvg).toBe('number');
      expect(typeof response.body.reviewCount).toBe('number');
      expect(Array.isArray(response.body.reviews)).toBe(true);
    });

    it('should validate individual review schema', async () => {
      const response = await request(app)
        .get('/api/v1/reviews')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      if (response.body.reviews.length > 0) {
        const review = response.body.reviews[0];
        expect(review).toHaveProperty('reviewer');
        expect(review).toHaveProperty('rating');
        expect(typeof review.rating).toBe('number');
        expect(review.rating).toBeGreaterThanOrEqual(1);
        expect(review.rating).toBeLessThanOrEqual(5);
      }
    });
  });

  describe('POST /api/v1/reviews/campaign', () => {
    it('should accept review campaign request', async () => {
      const response = await request(app)
        .post('/api/v1/reviews/campaign')
        .query({ tenantId: 'demo-tenant' })
        .send({
          channel: 'sms',
          message: 'Please leave a review',
          sandbox: true,
          recipients: [
            { name: 'Test User', phone: '+61400000000', consent: true }
          ]
        });

      expect([200, 201]).toContain(response.status);
      expect(response.body).toHaveProperty('campaignId');
      expect(response.body).toHaveProperty('status');
    });

    it('should validate request body', async () => {
      const response = await request(app)
        .post('/api/v1/reviews/campaign')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should support email channel', async () => {
      const response = await request(app)
        .post('/api/v1/reviews/campaign')
        .query({ tenantId: 'demo-tenant' })
        .send({
          channel: 'email',
          message: 'Please leave a review',
          sandbox: true,
          recipients: [
            { name: 'Test User', email: 'test@example.com', consent: true }
          ]
        });

      expect([200, 201]).toContain(response.status);
    });
  });

  describe('GET /api/v1/insights', () => {
    it('should return insights array', async () => {
      const response = await request(app)
        .get('/api/v1/insights')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should validate insight schema', async () => {
      const response = await request(app)
        .get('/api/v1/insights')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      if (response.body.length > 0) {
        const insight = response.body[0];
        expect(insight).toHaveProperty('title');
        expect(insight).toHaveProperty('urgency');
        expect(insight).toHaveProperty('impact');
        expect(insight).toHaveProperty('cta');
      }
    });
  });

  describe('POST /api/v1/insights/regenerate', () => {
    it('should accept regenerate request', async () => {
      const response = await request(app)
        .post('/api/v1/insights/regenerate')
        .query({ tenantId: 'demo-tenant' })
        .send({});

      expect([200, 201]).toContain(response.status);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/v1/tasks', () => {
    it('should return tasks array', async () => {
      const response = await request(app)
        .get('/api/v1/tasks')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should validate task schema', async () => {
      const response = await request(app)
        .get('/api/v1/tasks')
        .query({ tenantId: 'demo-tenant' });

      expect(response.status).toBe(200);
      if (response.body.length > 0) {
        const task = response.body[0];
        expect(task).toHaveProperty('title');
        expect(task).toHaveProperty('status');
        expect(task).toHaveProperty('owner');
      }
    });
  });

  describe('POST /api/v1/insights/business-summary', () => {
    it('should accept business summary request', async () => {
      const response = await request(app)
        .post('/api/v1/insights/business-summary')
        .send({
          business: {
            name: 'Royal Plumbing',
            placeId: 'ChIJG_C86EeF1moR2P33-5uSuNU'
          },
          stats: {
            gridSize: 3,
            radiusKm: 5,
            totalCells: 9,
            appearances: 7,
            coveragePct: 77.8,
            bestRank: 2,
            avgRank: 10.6
          }
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('summary');
      expect(typeof response.body.summary).toBe('string');
    });

    it('should validate summary contains insights', async () => {
      const response = await request(app)
        .post('/api/v1/insights/business-summary')
        .send({
          business: { name: 'Test Business' },
          stats: {
            gridSize: 3,
            radiusKm: 5,
            totalCells: 9,
            appearances: 7,
            coveragePct: 77.8,
            bestRank: 2,
            avgRank: 10.6
          }
        });

      expect(response.status).toBe(200);
      const { summary } = response.body;
      expect(summary).toBeDefined();
      expect(summary.length).toBeGreaterThan(0);
    });

    it('should require business name', async () => {
      const response = await request(app)
        .post('/api/v1/insights/business-summary')
        .send({
          business: {},
          stats: { gridSize: 3 }
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/v1/business-search', () => {
    it('should accept search query', async () => {
      const response = await request(app)
        .get('/api/v1/business-search')
        .query({ q: 'plumber' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('results');
      expect(Array.isArray(response.body.results)).toBe(true);
    });

    it('should validate search result schema', async () => {
      const response = await request(app)
        .get('/api/v1/business-search')
        .query({ q: 'plumber' });

      expect(response.status).toBe(200);
      if (response.body.results.length > 0) {
        const result = response.body.results[0];
        expect(result).toHaveProperty('name');
        expect(result).toHaveProperty('category');
        expect(result).toHaveProperty('location');
      }
    });
  });
});
