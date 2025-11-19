import express, { Request, Response } from 'express';
import cors from 'cors';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './lib/logger.js';
import { startDiskMonitoring, checkDiskSpace } from './lib/diskMonitor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file before importing routes that use Prisma
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();
        // Remove quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  });
}

// Now import routes
import prospectsRouter from './routes/prospects.js';
import companiesRouter from './routes/companies.js';
import keywordsRouter from './routes/keywords.js';
import geoGridsRouter from './routes/geoGrids.js';
import competitorRankingsRouter from './routes/competitorRankings.js';
import rankingTrackerRouter from './routes/rankingTracker.js';
import crmRouter from './routes/crm.js';
import apiV1Router from './routes/api-v1.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
// Increase JSON payload limit to handle large geo-grid data in insights endpoint
app.use(express.json({ limit: '10mb' }));

// Health check endpoint with disk space monitoring
app.get('/health', (req: Request, res: Response) => {
  const diskInfo = checkDiskSpace();
  res.json({
    status: diskInfo.status === 'ok' || diskInfo.status === 'warning' ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    service: 'backend',
    disk: {
      availableGB: diskInfo.availableGB,
      usedPercent: diskInfo.usedPercent,
      status: diskInfo.status
    }
  });
});

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'LocalRankAI Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      prospects: '/api/prospects'
    }
  });
});

// API Routes
app.use('/api/companies', companiesRouter);
app.use('/api/prospects', prospectsRouter);
app.use('/api/keywords', keywordsRouter);
app.use('/api/geo-grids', geoGridsRouter);
app.use('/api/competitor-rankings', competitorRankingsRouter);
app.use('/api/ranking-tracker', rankingTrackerRouter);
app.use('/api/crm', crmRouter);

// v1 API Routes (for modern frontend compatibility)
app.use('/api/v1', apiV1Router);

// Start disk monitoring BEFORE server starts
logger.info('Starting disk space monitoring...');
startDiskMonitoring();

// Start server
app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
  logger.info('Backend server started successfully');
});

export default app;
