# Phase 2.1: Ranking & SEO Features - Implementation Guide

**Completion Date:** 2025-11-16
**Status:** ✅ Phase 2.1 Complete - Database & Backend Services
**Commit:** 3781d0b

---

## Overview

Phase 2.1 establishes the foundation for ranking and SEO tracking by implementing comprehensive database models, backend services, and API endpoints. This enables tracking of keywords, ranking history, geographic coverage, and competitor analysis.

---

## Database Architecture

### New Prisma Models (4 models)

#### 1. Keyword Model
```typescript
- id: String (CUID, primary key)
- prospectId: String (foreign key to Prospect)
- keyword: String (normalized to lowercase)
- searchVolume: Int? (monthly search volume)
- difficulty: Float? (0-100 scale)
- intent: String? (commercial, informational, transactional, navigational)
- currentRank: Int? (current SERP position 1-100+)
- currentUrl: String? (URL currently ranking)
- trafficsEstimate: Float? (monthly traffic estimate)
- rankHistory: String? (JSON array of historical rankings)
- trackingStarted: DateTime (when tracking began)
- lastChecked: DateTime? (last rank check timestamp)
- createdAt, updatedAt: DateTime
```

**Indexes:**
- prospectId, keyword
- Composite for efficient queries

#### 2. RankingHistory Model
```typescript
- id: String (CUID, primary key)
- prospectId: String (foreign key to Prospect)
- date: DateTime (snapshot date/time)
- totalKeywords: Int (total keywords tracked)
- top10Count: Int (keywords in top 10)
- top20Count: Int (keywords in top 20)
- top50Count: Int (keywords in top 50)
- top100Count: Int (keywords in top 100)
- avgRank: Float? (average ranking position)
- createdAt: DateTime
```

**Purpose:** Historical snapshots for trend analysis and reporting

#### 3. GeoGrid Model
```typescript
- id: String (CUID, primary key)
- prospectId: String (foreign key to Prospect)
- latitude: Float (grid center latitude)
- longitude: Float (grid center longitude)
- radius: Int? (search radius in miles/km, default 5)
- gridHealth: Float (0-100 health percentage)
- coverage: Float? (% of grid covered)
- competitorsCount: Int? (competitors in grid)
- marketShare: Float? (estimated market share %)
- localRankings: String? (JSON array of local rankings)
- competitorData: String? (JSON competitor positions)
- lastUpdated: DateTime
- createdAt, updatedAt: DateTime
```

**Purpose:** Geographic coverage analysis and local ranking tracking

#### 4. CompetitorRanking Model
```typescript
- id: String (CUID, primary key)
- prospectId: String (foreign key to Prospect)
- competitorName: String
- competitorUrl: String
- keywordComparison: String? (JSON array of comparisons)
- winningKeywords: String? (JSON array where we rank better)
- losingKeywords: String? (JSON array where they rank better)
- avgRankDiff: Float? (average position difference)
- commonKeywords: Int? (keywords competing on)
- lastAnalyzed: DateTime?
- createdAt, updatedAt: DateTime
```

**Purpose:** Competitive intelligence and gap analysis

### Prospect Model Updates

Added relations to all new ranking models:
```typescript
keywords: Keyword[]
rankingHistory: RankingHistory[]
geoGrids: GeoGrid[]
competitorRankings: CompetitorRanking[]
```

All relations use cascade delete for data integrity.

---

## Backend Services (4 New Services)

### 1. KeywordService (`backend/src/services/keyword.service.ts`)

**Core Methods:**

```typescript
// Retrieval
getKeywordsByProspect(prospectId): Keyword[]
getKeywordById(id): Keyword | null
getTopRankingKeywords(prospectId, topN=10): Keyword[]
getProspectKeywordMetrics(prospectId): {
  totalKeywords, top10, top20, top50, top100, avgRank
}

// Mutations
createKeyword(data): Keyword
updateKeyword(id, data): Keyword
deleteKeyword(id): Keyword

// Bulk Operations
updateKeywordRankings(prospectId, rankings): number
```

**Key Features:**
- Automatic lowercase normalization
- Duplicate detection (per prospect)
- Metrics aggregation (top 10/20/50/100)
- Bulk ranking updates from DataForSEO

---

### 2. RankingHistoryService (`backend/src/services/rankingHistory.service.ts`)

**Core Methods:**

```typescript
// Snapshots
createSnapshot(prospectId): RankingHistory
getLatestSnapshot(prospectId): RankingHistory | null

// Historical Data
getHistoryByProspect(prospectId): RankingHistory[]
getHistoryDateRange(prospectId, startDate, endDate): RankingHistory[]

// Analysis
calculateTrend(prospectId, days=30): {
  startTop10, endTop10, top10Change,
  startAvgRank, endAvgRank, avgRankChange,
  trend: 'improving'|'declining'|'stable'|'no_data'
}
getProspectRankingSummary(prospectId): {
  latestSnapshot, trend, weeklyChange
}

// Maintenance
deleteOldSnapshots(prospectId, keepDays=90): number
```

**Key Features:**
- Daily/weekly snapshot creation
- Trend detection (improving, declining, stable)
- Weekly and monthly comparisons
- Automatic old data cleanup

---

### 3. GeoGridService (`backend/src/services/geoGrid.service.ts`)

**Core Methods:**

```typescript
// CRUD
createGeoGrid(data): GeoGrid
getGridById(id): GeoGrid | null
getGridsByProspect(prospectId): GeoGrid[]
updateGeoGrid(id, data): GeoGrid
deleteGeoGrid(id): GeoGrid

// Updates
updateLocalRankings(geoGridId, rankings): GeoGrid
updateCompetitorData(geoGridId, competitors): GeoGrid

// Analytics
getUnhealthyGrids(prospectId, threshold=50): GeoGrid[]
getAverageGridHealth(prospectId): number
getCoverageSummary(prospectId): {
  totalGrids, avgHealth, healthyGrids, unhealthyGrids,
  avgCoverage, avgCompetitors
}

// Queries
getGridsNearCoordinate(prospectId, lat, lon, radius=10): GeoGrid[]
```

**Key Features:**
- Geographic grid creation at specific coordinates
- Health scoring (0-100)
- Haversine distance calculations
- Competitor position tracking per grid

---

### 4. CompetitorRankingService (`backend/src/services/competitorRanking.service.ts`)

**Core Methods:**

```typescript
// CRUD
createCompetitorRanking(data): CompetitorRanking
getCompetitorRankingById(id): CompetitorRanking | null
getCompetitorsByProspect(prospectId): CompetitorRanking[]
updateCompetitorRanking(id, data): CompetitorRanking
deleteCompetitorRanking(id): CompetitorRanking

// Comparisons
updateKeywordComparison(id, comparison): CompetitorRanking
getOpportunityKeywords(id, maxDiff=5): KeywordComparisonData[]
getThreatKeywords(id, threshold=10): KeywordComparisonData[]

// Analysis
getTopCompetitors(prospectId, limit=5): CompetitorRanking[]
getCompetitorSummary(prospectId): {
  topCompetitor, averageCompetitorAdvantage,
  winningAgainst, losingAgainst, totalCompetitors
}
```

**Key Features:**
- Keyword-by-keyword comparison
- Opportunity identification (close misses)
- Threat detection (competitors gaining ground)
- Competitive advantage calculations

---

## API Routes (20+ Endpoints)

### Keywords Routes (`/api/keywords/`)

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/prospect/:prospectId` | List all keywords for prospect |
| GET | `/:id` | Get single keyword |
| POST | `/` | Create keyword |
| PUT | `/:id` | Update keyword |
| DELETE | `/:id` | Delete keyword |
| GET | `/prospect/:prospectId/metrics` | Get keyword metrics |
| GET | `/prospect/:prospectId/top` | Get top ranking keywords |
| PATCH | `/prospect/:prospectId/bulk-update` | Bulk update rankings |

### Rankings Routes (`/api/rankings/`)

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/prospect/:prospectId/history` | Get ranking history |
| GET | `/prospect/:prospectId/latest` | Get latest snapshot |
| GET | `/prospect/:prospectId/trend` | Calculate trend |
| GET | `/prospect/:prospectId/summary` | Get dashboard summary |
| GET | `/prospect/:prospectId/history-range` | Date range query |
| POST | `/prospect/:prospectId/snapshot` | Create snapshot |
| DELETE | `/prospect/:prospectId/old-snapshots` | Cleanup old data |

### GeoGrids Routes (`/api/geo-grids/`)

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/prospect/:prospectId` | List grids |
| GET | `/:id` | Get single grid |
| POST | `/` | Create grid |
| PUT | `/:id` | Update grid |
| DELETE | `/:id` | Delete grid |
| GET | `/prospect/:prospectId/coverage` | Coverage summary |
| GET | `/prospect/:prospectId/unhealthy` | Unhealthy grids |
| GET | `/prospect/:prospectId/avg-health` | Average health |
| PATCH | `/:id/local-rankings` | Update rankings |
| PATCH | `/:id/competitor-data` | Update competitors |
| GET | `/prospect/:prospectId/near` | Nearby grids |

### Competitor Rankings Routes (`/api/competitor-rankings/`)

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/prospect/:prospectId` | List competitors |
| GET | `/:id` | Get competitor |
| POST | `/` | Create competitor |
| PUT | `/:id` | Update competitor |
| DELETE | `/:id` | Delete competitor |
| GET | `/prospect/:prospectId/summary` | Advantage summary |
| GET | `/prospect/:prospectId/top` | Top competitors |
| PATCH | `/:id/keyword-comparison` | Update comparison |
| GET | `/:id/opportunities` | Opportunity keywords |
| GET | `/:id/threats` | Threat keywords |

---

## File Structure

```
backend/
├── prisma/
│   ├── schema.prisma (updated with 4 new models)
│   └── migrations/
│       └── 20251116022537_add_rankings_seo_models/
│           └── migration.sql
├── src/
│   ├── services/
│   │   ├── keyword.service.ts (NEW)
│   │   ├── rankingHistory.service.ts (NEW)
│   │   ├── geoGrid.service.ts (NEW)
│   │   └── competitorRanking.service.ts (NEW)
│   ├── routes/
│   │   ├── keywords.ts (NEW)
│   │   ├── rankings.ts (NEW)
│   │   ├── geoGrids.ts (NEW)
│   │   └── competitorRankings.ts (NEW)
│   └── index.ts (updated with route registrations)
└── package.json (no changes)
```

---

## Key Features Implemented

### ✅ Data Persistence
- SQLite database with Prisma ORM
- 4 new models with proper relationships
- Automatic timestamps and cascade deletes
- JSON storage for complex data arrays

### ✅ Business Logic
- Keyword tracking with SEO metrics
- Historical ranking analysis
- Geographic grid health scoring
- Competitive intelligence gathering

### ✅ API Design
- RESTful endpoints with proper HTTP methods
- Consistent error handling (400/404/500)
- Query parameter support for filtering
- Bulk operation endpoints

### ✅ Type Safety
- Full TypeScript implementation
- Type-safe service interfaces
- Input validation
- Proper error types

### ✅ Performance
- Database indexes on frequently queried columns
- Efficient aggregation queries
- Pagination-ready structure
- Bulk update operations

---

## DataForSEO Integration Ready

Phase 2.1 provides the backend structure ready for DataForSEO API integration in Phase 2.2:

**Ranking Updates:** `updateKeywordRankings()` accepts DataForSEO response format
**Batch Processing:** Bulk update methods for efficient data sync
**Historical Tracking:** Snapshot creation supports automated daily updates
**Competitor Data:** Structure ready for competitor API responses

---

## Testing Status

### ✅ Type Checking
- TypeScript compilation: **SUCCESS** (no errors)
- All services properly typed
- Interfaces for all API operations

### ✅ Route Registration
- All 4 route files imported in index.ts
- Routes registered with correct paths
- No path conflicts

### ✅ Database Migration
- Migration created: `20251116022537_add_rankings_seo_models`
- Applied successfully to SQLite
- Prisma client regenerated

### ✅ Service Functions
- All methods implemented
- Proper error handling
- Input validation

---

## What's Next (Phase 2.2)

### DataForSEO Integration
1. Add DataForSEO API client service
2. Implement keyword position tracking
3. Implement competitor tracking
4. Set up scheduled ranking updates

### Frontend Components
1. Keywords dashboard page
2. Ranking history charts
3. Competitive analysis views
4. Geographic coverage maps

### Advanced Features
1. Automated daily/weekly snapshots
2. Alert system for ranking drops
3. Opportunity scoring
4. Custom reporting

---

## Git Commit Information

**Commit Hash:** 3781d0b
**Message:** `feat(rankings): implement Phase 2.1 - ranking and SEO database models with backend services`

**Files Added:** 10
- 4 new services
- 4 new route files
- 1 migration file
- 1 updated index.ts

**Lines of Code:** ~1,958 added

---

## Code Quality Notes

✅ **Architecture:** Follows Phase 1 patterns for consistency
✅ **Error Handling:** Consistent HTTP status codes
✅ **Validation:** Input validation for all mutations
✅ **Type Safety:** Full TypeScript implementation
✅ **Documentation:** JSDoc comments on all public methods
✅ **Testing:** TypeScript compilation verified

---

## Performance Considerations

- **Keyword Queries:** O(1) with prospectId index
- **Metrics Calculation:** O(n) where n = number of keywords
- **Trend Analysis:** O(n) where n = snapshots in date range
- **Distance Calculations:** O(m) where m = grids (Haversine)
- **Competitor Analysis:** O(k) where k = common keywords

All operations suitable for real-time API responses.

---

**Phase 2.1 Status: ✅ COMPLETE**

Ready to proceed to Phase 2.2: DataForSEO Integration & Frontend Components

🚀 Generated with [Claude Code](https://claude.com/claude-code)
