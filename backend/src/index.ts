import express, { Request, Response } from 'express';
import cors from 'cors';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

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

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'backend'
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

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

export default app;
