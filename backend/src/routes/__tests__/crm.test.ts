import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import crmRouter from '../crm.js';
import { ProspectService } from '../../services/prospect.service.js';

// Mock the ProspectService
vi.mock('../../services/prospect.service.js', () => ({
  ProspectService: {
    getAllProspects: vi.fn(),
  },
}));

describe('CRM Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/crm', crmRouter);
    vi.clearAllMocks();
  });

  describe('GET /api/crm/dashboard/metrics', () => {
    it('should return aggregated metrics for empty prospects', async () => {
      vi.mocked(ProspectService.getAllProspects).mockResolvedValue([]);

      const response = await request(app).get('/api/crm/dashboard/metrics');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        prospects: {
          total: 0,
          contacted: 0,
          interested: 0,
          closedWon: 0,
          conversionRate: '0%',
        },
        customers: {
          total: 0,
          monthlyRevenue: 0,
        },
        emails: {
          sent: 0,
          opened: 0,
          replied: 0,
          openRate: '0%',
          replyRate: '0%',
        },
        calls: {
          scheduled: 0,
          completed: 0,
        },
      });
    });

    it('should calculate metrics correctly with sample data', async () => {
      const mockProspects = [
        {
          id: '1',
          name: 'John Doe',
          status: 'contacted',
          salesStatus: 'interested',
          emailsSentCount: 2,
          emailsOpenedCount: 1,
          emailsRepliedCount: 0,
          callsScheduledCount: 1,
          callsCompletedCount: 0,
        },
        {
          id: '2',
          name: 'Jane Smith',
          status: 'new',
          salesStatus: 'closed',
          emailsSentCount: 1,
          emailsOpenedCount: 1,
          emailsRepliedCount: 1,
          callsScheduledCount: 0,
          callsCompletedCount: 1,
        },
      ];

      vi.mocked(ProspectService.getAllProspects).mockResolvedValue(mockProspects as any);

      const response = await request(app).get('/api/crm/dashboard/metrics');

      expect(response.status).toBe(200);
      expect(response.body.prospects.total).toBe(2);
      expect(response.body.prospects.contacted).toBe(1);
      expect(response.body.prospects.interested).toBe(1);
      expect(response.body.prospects.closedWon).toBe(1);
      expect(response.body.emails.sent).toBe(3);
      expect(response.body.emails.opened).toBe(2);
      expect(response.body.calls.scheduled).toBe(1);
    });

    it('should handle errors gracefully', async () => {
      vi.mocked(ProspectService.getAllProspects).mockRejectedValue(
        new Error('Database connection failed')
      );

      const response = await request(app).get('/api/crm/dashboard/metrics');

      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Failed to fetch CRM metrics');
      expect(response.body.details).toContain('Database connection failed');
    });
  });

  describe('GET /api/crm/pipeline', () => {
    it('should return pipeline stage distribution', async () => {
      const mockProspects = [
        { id: '1', status: 'new', salesStatus: 'new', callsScheduledCount: 0, callsCompletedCount: 0 },
        { id: '2', status: 'contacted', salesStatus: 'interested', callsScheduledCount: 1, callsCompletedCount: 0 },
        { id: '3', status: 'contacted', salesStatus: 'closed', callsScheduledCount: 0, callsCompletedCount: 1 },
      ];

      vi.mocked(ProspectService.getAllProspects).mockResolvedValue(mockProspects as any);

      const response = await request(app).get('/api/crm/pipeline');

      expect(response.status).toBe(200);
      expect(response.body.total).toBe(3);
      expect(response.body.pipeline.new).toBe(1);
      expect(response.body.pipeline.contacted).toBe(2);
      expect(response.body.pipeline.closed_won).toBe(1);
    });

    it('should calculate conversion rate correctly', async () => {
      const mockProspects = [
        { id: '1', salesStatus: 'closed', callsScheduledCount: 0, callsCompletedCount: 0 },
        { id: '2', salesStatus: 'interested', callsScheduledCount: 0, callsCompletedCount: 0 },
        { id: '3', salesStatus: 'new', callsScheduledCount: 0, callsCompletedCount: 0 },
      ];

      vi.mocked(ProspectService.getAllProspects).mockResolvedValue(mockProspects as any);

      const response = await request(app).get('/api/crm/pipeline');

      expect(response.status).toBe(200);
      expect(response.body.conversionRate).toBe('33.3%');
    });
  });

  describe('GET /api/crm/leads', () => {
    it('should return all leads without filters', async () => {
      const mockProspects = [
        { id: '1', name: 'Lead 1', status: 'new' },
        { id: '2', name: 'Lead 2', status: 'contacted' },
      ];

      vi.mocked(ProspectService.getAllProspects).mockResolvedValue(mockProspects as any);

      const response = await request(app).get('/api/crm/leads');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data).toEqual(mockProspects);
    });

    it('should support filtering by status', async () => {
      const mockProspects = [{ id: '1', name: 'Lead 1', status: 'contacted' }];

      vi.mocked(ProspectService.getAllProspects).mockResolvedValue(mockProspects as any);

      const response = await request(app)
        .get('/api/crm/leads')
        .query({ status: 'contacted' });

      expect(response.status).toBe(200);
      expect(response.body.count).toBe(1);
    });

    it('should support filtering by salesStatus', async () => {
      const mockProspects = [{ id: '1', name: 'Lead 1', salesStatus: 'interested' }];

      vi.mocked(ProspectService.getAllProspects).mockResolvedValue(mockProspects as any);

      const response = await request(app)
        .get('/api/crm/leads')
        .query({ salesStatus: 'interested' });

      expect(response.status).toBe(200);
    });
  });
});
