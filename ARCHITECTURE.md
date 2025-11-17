# Architecture & Design Document

**Project:** LocalRankAI - CRM & Local SEO Ranking Platform
**Last Updated:** 2025-11-17
**Status:** Production Ready

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Layers](#architecture-layers)
3. [Frontend Architecture](#frontend-architecture)
4. [Backend Architecture](#backend-architecture)
5. [Data Models & Database](#data-models--database)
6. [Data Flow Patterns](#data-flow-patterns)
7. [Design Patterns](#design-patterns)
8. [Component Interaction](#component-interaction)
9. [State Management](#state-management)
10. [API Design](#api-design)
11. [Security Considerations](#security-considerations)
12. [Scalability & Performance](#scalability--performance)

---

## System Overview

LocalRankAI is a full-stack web application built with modern technologies for managing local SEO rankings and CRM operations. It provides insights into business visibility, tracks rankings across geographic locations, manages citations, and facilitates sales operations.

### Core Capabilities

- **Ranking Tracking**: Monitor keyword rankings across geographic grids
- **CRM Dashboard**: Manage prospects, customers, and sales pipeline
- **Citation Management**: Audit and manage business listings
- **Review Management**: Aggregate and respond to customer reviews
- **Task Management**: Organize follow-ups and action items
- **AI Insights**: Generate automated recommendations based on data

### Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend Framework** | React | 18.3.1 |
| **Frontend Build** | Vite | 7.1.7 |
| **Language** | TypeScript | 5.9.3 |
| **State Management** | TanStack React Query | 5.90.7 |
| **Backend Framework** | Express.js | 4.18.2 |
| **Database ORM** | Prisma | 6.19.0 |
| **Database** | SQLite (dev) / PostgreSQL (prod) | Latest |
| **Testing** | Vitest, Cypress | 2.1.3, 14.0.0 |
| **Styling** | Tailwind CSS | 3.4.18 |
| **UI Components** | Shopify Polaris | 13.9.5 |

---

## Architecture Layers

The system follows a **layered architecture** pattern with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│          Presentation Layer             │
│  (React Components, UI, User Interaction)
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│        Application Layer                │
│  (Custom Hooks, React Query, State Mgmt)
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         API Communication               │
│  (HTTP Client, Axios, Route Definitions)
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      Backend Service Layer              │
│  (Business Logic, Data Transformations)
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│     Data Access Layer (ORM)             │
│  (Prisma, Database Queries)             │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│        Persistence Layer                │
│  (SQLite / PostgreSQL Database)         │
└─────────────────────────────────────────┘
```

---

## Frontend Architecture

### Directory Structure

```
frontend/src/
├── components/           # React UI Components (19 files)
│   ├── Dashboard.tsx              # Main dashboard container
│   ├── CRMTab.tsx                 # Sales/CRM interface
│   ├── GeoGridMap.tsx             # Map visualization
│   ├── InsightsPanel.tsx          # AI-generated recommendations
│   ├── YourRankingsCard.tsx       # Ranking metrics card
│   ├── GMBHealthScore.tsx         # Health score display
│   ├── RankingsDashboard.tsx      # Rankings view
│   ├── ProspectList.tsx           # List of prospects
│   ├── ProspectDetail.tsx         # Individual prospect view
│   ├── CallActivityLog.tsx        # Call tracking UI
│   ├── EmailActivityTable.tsx     # Email campaign tracking
│   ├── BusinessProfileHero.tsx    # Business header section
│   ├── PipelineFunnel.tsx         # Sales funnel visualization
│   └── __tests__/                 # Component unit tests (19 test files)
│
├── api/                  # API Integration & Hooks (15 files)
│   ├── client.ts                  # Axios HTTP client configuration
│   ├── useRankings.ts             # Rankings data hook
│   ├── useGeoGrid.ts              # Geographic grid hook
│   ├── useCitations.ts            # Citation audit hook
│   ├── useReviews.ts              # Reviews aggregation hook
│   ├── useTasks.ts                # Task management hook
│   ├── useInsights.ts             # AI insights hook
│   ├── useBusinessSearch.ts       # Business search hook
│   ├── useBusinessSummary.ts      # Business summary hook
│   ├── useClientBusinessRankings.ts  # Client rankings hook
│   ├── useProspects.ts            # Prospects list hook
│   ├── useCustomers.ts            # Customers hook
│   └── __tests__/                 # Hook integration tests
│
├── hooks/                # Custom React Hooks (utilities)
│   ├── useGeoGrids.ts             # Geo grid utilities
│   ├── useProspects.ts            # Prospect utilities
│   └── useRankings.ts             # Ranking utilities
│
├── types/                # TypeScript Type Definitions
│   ├── rankings.ts                # Ranking-related types
│   ├── react-leaflet.d.ts         # Map library types
│   └── [others].ts                # Domain-specific types
│
├── utils/                # Utility Functions
│   └── healthScore.ts             # Health score calculations
│
├── test/                 # Test Configuration
│   └── setup.ts                   # Vitest test environment setup
│
├── App.tsx               # Root component with routing
├── main.tsx              # React entry point
├── index.css             # Global styles (Tailwind config)
└── setupTests.ts         # Test setup and mocks
```

### Component Architecture

```
App (Root)
├── Dashboard (Main Container)
│   ├── InsightsPanel (AI Recommendations)
│   ├── YourRankingsCard (Key Metrics)
│   ├── GeoGridMap (Map Visualization)
│   ├── GMBHealthScore (Health Metrics)
│   ├── CRMTab (Sales Management)
│   │   ├── ProspectList
│   │   ├── ProspectDetail
│   │   ├── CallActivityLog
│   │   └── EmailActivityTable
│   ├── RankingsDashboard (Keyword Rankings)
│   ├── CitationManagement (Business Listings)
│   ├── ReviewManagement (Customer Reviews)
│   └── TaskManagement (Action Items)
```

### Technology Stack (Frontend)

| Purpose | Technology | Details |
|---------|-----------|---------|
| **UI Framework** | React 18.3.1 | Component-based architecture |
| **Build Tool** | Vite 7.1.7 | Lightning-fast dev server & builds |
| **Language** | TypeScript 5.9.3 | Type-safe development |
| **State Management** | TanStack React Query 5.90.7 | Server state caching & synchronization |
| **Styling** | Tailwind CSS 3.4.18 | Utility-first CSS framework |
| **UI Components** | Shopify Polaris 13.9.5 | Pre-built accessible components |
| **Maps** | Leaflet 1.9.4 + React Leaflet 4.2.1 | Map visualization |
| **HTTP Client** | Axios 1.13.2 | HTTP requests |
| **Testing** | Vitest 2.1.3 | Unit testing |
| **Testing** | React Testing Library 16.0.0 | Component testing |
| **E2E Testing** | Cypress 14.0.0 | End-to-end testing |
| **Linting** | ESLint 9.36.0 | Code quality |

### Styling Architecture

- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Design System**: Colors, spacing, and typography defined in `index.css`
- **Component Styles**: Inline Tailwind classes within components
- **Dark Mode**: Supported through Tailwind's dark mode utilities
- **Custom Theme**: Brand colors extended in Tailwind config

---

## Backend Architecture

### Directory Structure

```
backend/src/
├── routes/               # API Route Handlers
│   ├── api-v1.ts             # Modern v1 API endpoints
│   ├── crm.ts                # CRM-specific endpoints
│   ├── prospects.ts          # Prospect CRUD operations
│   ├── companies.ts          # Company management
│   ├── keywords.ts           # Keyword tracking
│   ├── rankings.ts           # Ranking data endpoints
│   ├── geoGrids.ts           # Geographic grid endpoints
│   ├── competitorRankings.ts # Competitor comparison
│   ├── citations.ts          # Citation management
│   ├── reviews.ts            # Review aggregation
│   └── __tests__/            # Route integration tests
│
├── services/             # Business Logic Layer
│   ├── company.service.ts          # Company operations
│   ├── prospect.service.ts         # Prospect operations
│   ├── keyword.service.ts          # Keyword tracking logic
│   ├── geoGrid.service.ts          # Geo grid operations
│   ├── rankingTracker.service.ts   # Ranking tracking
│   ├── rankingHistory.service.ts   # Historical rankings
│   ├── competitorRanking.service.ts# Competitor analysis
│   ├── dataforseo.service.ts       # DataForSEO API integration
│   ├── citation.service.ts         # Citation operations
│   ├── review.service.ts           # Review operations
│   └── __tests__/                  # Service unit tests
│
├── lib/                  # Shared Utilities
│   └── prisma.ts             # Prisma client singleton
│
├── generated/            # Auto-generated Prisma Types
│   └── prisma/
│       ├── client.ts         # Prisma client (auto-generated)
│       └── models/           # Type definitions (auto-generated)
│
├── middleware/           # Express Middleware
│   ├── cors.ts               # CORS configuration
│   ├── errorHandler.ts       # Global error handling
│   └── logging.ts            # Request logging
│
├── utils/                # Utility Functions
│   ├── validators.ts         # Input validation
│   └── helpers.ts            # Helper functions
│
├── index.ts              # Express app initialization
├── server.ts             # Server startup
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript config
```

### API Routes Architecture

```
Express Server (Port 3001)
│
├── /health                                  # Health check
│
├── /api/v1/                                 # Modern API v1
│   ├── GET /rankings                        # List rankings
│   ├── GET /rankings/grid                   # Geo-grid rankings
│   ├── GET /insights                        # AI insights
│   ├── POST /insights/regenerate            # Regenerate insights
│   ├── POST /insights/from-geogrid          # Generate from grid
│   └── [other v1 routes]
│
├── /api/prospects/                          # Prospect management
│   ├── GET /                                # List prospects
│   ├── POST /                               # Create prospect
│   ├── GET /:id                             # Get prospect
│   ├── PUT /:id                             # Update prospect
│   └── DELETE /:id                          # Delete prospect
│
├── /api/companies/                          # Company management
│   ├── GET /                                # List companies
│   ├── POST /                               # Create company
│   ├── GET /:id                             # Get company
│   ├── PUT /:id                             # Update company
│   └── DELETE /:id                          # Delete company
│
├── /api/keywords/                           # Keyword tracking
│   ├── GET /                                # List keywords
│   ├── POST /                               # Create keyword
│   └── [CRUD operations]
│
├── /api/rankings/                           # Ranking data
│   ├── GET /                                # List rankings
│   ├── GET /grid                            # Grid rankings
│   └── [other ranking routes]
│
├── /api/geo-grids/                          # Geographic grids
│   ├── GET /                                # List grids
│   ├── POST /                               # Create grid
│   └── [CRUD operations]
│
└── /api/crm/                                # CRM-specific endpoints
    ├── GET /dashboard                       # CRM dashboard data
    ├── POST /activity                       # Log activity
    └── [other CRM routes]
```

### Technology Stack (Backend)

| Purpose | Technology | Details |
|---------|-----------|---------|
| **Framework** | Express.js 4.18.2 | HTTP server framework |
| **Language** | TypeScript 5.3.3 | Type-safe backend |
| **Database ORM** | Prisma 6.19.0 | Type-safe database access |
| **Database** | SQLite (dev) / PostgreSQL (prod) | Data persistence |
| **HTTP Client** | Axios 1.6.2 | External API calls |
| **CORS** | cors 2.8.5 | Cross-origin requests |
| **Testing** | Vitest 2.1.3 | Unit testing |
| **Testing** | Supertest 6.3.4 | API integration testing |
| **Runtime** | Node.js 18+ | JavaScript runtime |
| **TypeScript Execution** | tsx | Run TypeScript directly |

### Service Layer Pattern

Each service encapsulates business logic for a domain:

```typescript
// Example: ProspectService
class ProspectService {
  async listProspects(filter: ProspectFilter): Promise<Prospect[]>
  async getProspectById(id: string): Promise<Prospect>
  async createProspect(data: CreateProspectInput): Promise<Prospect>
  async updateProspect(id: string, data: UpdateProspectInput): Promise<Prospect>
  async deleteProspect(id: string): Promise<void>
  async getProspectRankings(prospectId: string): Promise<RankingData>
}
```

---

## Data Models & Database

### Database Schema Overview

The system uses Prisma ORM with the following core entities:

#### Core Entities

```typescript
model Company {
  id: String @id
  name: String
  website: String?
  phone: String?
  email: String?
  address: String?
  city: String?
  state: String?
  zipCode: String?
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  prospects: Prospect[]
  keywords: Keyword[]
}

model Prospect {
  id: String @id
  companyId: String
  name: String
  email: String?
  phone: String?
  status: ProspectStatus          // new, qualified, negotiating, closed-won, closed-lost
  salesStatus: SalesStatus        // lead, opportunity, customer
  estimatedValue: Float?
  targetBusinessName: String?
  targetPlaceId: String?
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  company: Company
  keywords: Keyword[]
  geoGrids: GeoGrid[]
  emailActivities: EmailActivity[]
  callActivities: CallActivity[]
  tasks: Task[]
}

model Keyword {
  id: String @id
  companyId: String?
  prospectId: String?
  keyword: String
  locationCode: Int
  device: Device               // desktop, mobile
  targetRank: Int?
  currentRank: Int?
  trend: String?
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  rankingHistory: RankingHistory[]
}

model RankingHistory {
  id: String @id
  keywordId: String
  rank: Int?
  date: DateTime
  url: String?
  tenantId: String

  keyword: Keyword
}

model GeoGrid {
  id: String @id
  prospectId: String
  centerLat: Float
  centerLng: Float
  gridSize: Int                // 3, 5, 7, etc.
  radiusKm: Float
  cellCount: Int
  topThreeCount: Int
  averageRank: Float?
  gridHealth: Float?           // Percentage of cells in top 3
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  prospect: Prospect
}
```

#### CRM & Activity Tracking

```typescript
model EmailActivity {
  id: String @id
  prospectId: String
  status: EmailStatus          // sent, opened, clicked, replied
  subject: String?
  body: String?
  sentAt: DateTime?
  openedAt: DateTime?
  clickedAt: DateTime?
  repliedAt: DateTime?
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  prospect: Prospect
}

model CallActivity {
  id: String @id
  prospectId: String
  status: CallStatus           // scheduled, completed, missed
  duration: Int?               // seconds
  scheduledAt: DateTime
  completedAt: DateTime?
  notes: String?
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  prospect: Prospect
}

model Task {
  id: String @id
  prospectId: String?
  title: String
  description: String?
  status: TaskStatus           // pending, in-progress, completed
  priority: TaskPriority       // low, medium, high
  dueDate: DateTime?
  impact: Int?                 // 1-5 rating
  effort: Int?                 // 1-5 rating
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime

  prospect: Prospect?
}
```

#### Analytics & Reporting

```typescript
model Insight {
  id: String @id
  prospectId: String?
  title: String
  description: String?
  type: InsightType            // opportunity, threat, recommendation
  severity: InsightSeverity    // low, medium, high
  actionItems: String[]        // Array of recommended actions
  tenantId: String
  createdAt: DateTime
  updatedAt: DateTime
}

model CitationAudit {
  id: String @id
  prospectId: String
  completedAt: DateTime
  overallScore: Float          // 0-100
  tenantId: String

  citations: Citation[]
}

model Citation {
  id: String @id
  auditId: String
  source: String               // Google Maps, Yelp, etc.
  businessName: String
  address: String?
  phone: String?
  consistency: Float           // 0-100 percentage
  status: CitationStatus       // present, mismatch, missing
  issues: String[]
  tenantId: String

  audit: CitationAudit
}

model Review {
  id: String @id
  prospectId: String
  source: String               // Google, Yelp, etc.
  author: String
  rating: Int                  // 1-5
  content: String
  sentiment: String?           // positive, neutral, negative
  publishedAt: DateTime
  tenantId: String

  prospect: Prospect
}
```

### Database Relationships

```
Company (1) ─── (M) Prospect
    │
    └─── (M) Keyword

Prospect (1) ─── (M) EmailActivity
    │         ─── (M) CallActivity
    │         ─── (M) Task
    │         ─── (M) GeoGrid
    │         ─── (M) CitationAudit
    │         ─── (M) Review
    │
    └─── (M) Keyword

Keyword (1) ─── (M) RankingHistory

GeoGrid (1) ─── (M) GeoGridCell
```

---

## Data Flow Patterns

### Request-Response Flow

```
1. User Action (Click, Form Submit)
         ↓
2. Component Event Handler
         ↓
3. React Hook (useQuery/useMutation)
         ↓
4. React Query State Management
         ↓
5. API Client (Axios)
         ↓
6. HTTP Request to Backend
         ↓
7. Express Route Handler
         ↓
8. Business Logic (Service Layer)
         ↓
9. Prisma ORM Query
         ↓
10. Database Query Execution
         ↓
11. Response Data
         ↓
12. React Query Cache Update
         ↓
13. Component Re-render
         ↓
14. UI Update
```

### Example: Rankings Data Flow

```
YourRankingsCard Component
    ↓
useRankings(params) Hook
    ↓
useQuery from React Query
    ↓
axios GET /api/v1/rankings
    ↓
api-v1.ts Route Handler
    ↓
ProspectService.getRankings()
    ↓
prisma.keyword.findMany()
    ↓
SQLite Query
    ↓
Rankings Data
    ↓
calculateRankingsFromGridResponse()
    ↓
HTTP 200 Response
    ↓
React Query Caches Data
    ↓
Component Re-renders with Data
```

### Mutation Flow (Create/Update/Delete)

```
User Submit Action
    ↓
useMutation Hook
    ↓
axios POST /api/crm
    ↓
Express Route Handler
    ↓
Input Validation
    ↓
Service Layer Processing
    ↓
Database Insert/Update/Delete
    ↓
Response with Updated Data
    ↓
React Query Invalidates Cache
    ↓
Automatic Refetch of Related Queries
    ↓
Component Re-render with Fresh Data
```

---

## Design Patterns

### 1. Custom Hooks Pattern

Abstracts complex data fetching logic into reusable hooks:

```typescript
// api/useRankings.ts
export const useRankings = (params: RankingQueryParams | null) => {
  return useQuery({
    queryKey: ['rankings', params],
    queryFn: () => fetchRankings(params),
    enabled: !!params,
    staleTime: 5 * 60 * 1000,  // 5 minutes
  });
};
```

**Benefits:**
- Encapsulates API calls
- Manages caching automatically
- Handles loading/error states
- Reusable across components

### 2. Service Layer Pattern

Separates business logic from HTTP handlers:

```typescript
// services/prospect.service.ts
export class ProspectService {
  async getRankingsForProspect(prospectId: string) {
    const prospect = await prisma.prospect.findUnique({
      where: { id: prospectId },
      include: { keywords: true },
    });
    // Business logic here
    return processedRankings;
  }
}

// routes/api-v1.ts
router.get('/rankings', async (req, res) => {
  const rankings = await ProspectService.getRankingsForProspect(prospectId);
  res.json(rankings);
});
```

**Benefits:**
- Testable business logic
- Reusable across multiple routes
- Easier to maintain
- Clear separation of concerns

### 3. Dependency Injection

Services receive dependencies rather than creating them:

```typescript
// Instead of creating Prisma inside service:
class ProspectService {
  private prisma = new PrismaClient(); // ❌ Wrong
}

// Inject Prisma:
class ProspectService {
  constructor(private prisma: PrismaClient) {} // ✅ Right
}

// Usage:
const service = new ProspectService(prisma);
```

**Benefits:**
- Easier testing (can mock Prisma)
- Loose coupling
- More flexible

### 4. Singleton Pattern

Single instance of expensive resources:

```typescript
// lib/prisma.ts
const prismaClientSingleton = () => {
  return new PrismaClient();
};

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined;
};

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

**Benefits:**
- Only one database connection
- Memory efficient
- Consistent across application

### 5. Component Composition Pattern

Build complex UIs from simple, reusable components:

```typescript
// Composing Dashboard
<Dashboard>
  <InsightsPanel insights={data} />
  <YourRankingsCard rankings={stats} />
  <GeoGridMap gridData={geoData} />
  <CRMTab prospects={prospects} />
</Dashboard>
```

**Benefits:**
- Reusable components
- Easy to test
- Clear component hierarchy
- Easy to maintain

### 6. Error Handling Pattern

Consistent error handling across the application:

```typescript
// Frontend
try {
  const data = await fetchRankings(params);
  setData(data);
} catch (error) {
  console.error('Error:', error);
  setError(error.message);
}

// Backend
router.get('/rankings', async (req, res, next) => {
  try {
    const rankings = await service.getRankings();
    res.json(rankings);
  } catch (error) {
    next(error); // Pass to error handler middleware
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
```

---

## Component Interaction

### Example: CRM Tab Data Flow

```
CRMTab Component
├── State: selectedProspect, prospects, activities
│
├── Data Fetching:
│   ├── useProspects() → GET /api/prospects
│   ├── useCalls() → GET /api/call-activities
│   └── useEmails() → GET /api/email-activities
│
├── Child Components:
│   ├── ProspectList
│   │   └── onClick → setSelectedProspect
│   │
│   ├── ProspectDetail (if selected)
│   │   ├── Shows selected prospect info
│   │   └── Updates stored in prospect state
│   │
│   ├── CallActivityLog
│   │   ├── Displays calls for selected prospect
│   │   └── onScheduleCall → POST /api/call-activities
│   │
│   └── EmailActivityTable
│       ├── Displays emails for selected prospect
│       └── onSendEmail → POST /api/email-activities
│
└── Interactions:
    ├── User selects prospect → Re-render detail panel
    ├── User logs call → Refetch call activities
    ├── User sends email → Refetch email activities
    └── Data updates trigger insights regeneration
```

### Example: Geo-Grid Map Interaction

```
GeoGridMap Component
├── Props: gridParams, geoGridData
│
├── Data:
│   ├── Map centered at gridParams coordinates
│   ├── Grid cells rendered for each cell in geoGridData
│   └── Cell color coded by ranking (green=top3, yellow=4-10, red=11+)
│
├── Interactions:
│   ├── Hover cell → Show ranking details
│   ├── Click cell → Show business details
│   ├── Click business → Navigate to insight details
│   └── Drag to pan, scroll to zoom
│
└── Updates:
    ├── gridParams change → Refetch geo grid data
    ├── Grid data updates → Re-render map
    └── User action → Generate/update insights
```

---

## State Management

### React Query Strategy

**Server State (Managed by React Query):**
- Ranking data
- Prospect information
- Company details
- Citation audits
- Review data
- Task lists
- Insights

**Configuration:**
```typescript
const DEFAULT_QUERY_CONFIG = {
  staleTime: 5 * 60 * 1000,        // 5 minutes
  gcTime: 10 * 60 * 1000,          // 10 minutes (cache retention)
  retry: 1,                         // Retry failed requests once
  refetchOnWindowFocus: false,      // Don't refetch on focus
};
```

**Cache Invalidation:**
```typescript
// After successful mutation, invalidate related queries
await queryClient.invalidateQueries({
  queryKey: ['prospects'],
});

// Or refetch specific data
await queryClient.refetchQueries({
  queryKey: ['rankings', prospectId],
});
```

### Local State (useState)

**UI-only state:**
- Active tab
- Modal visibility
- Form input values
- Temporary filters
- Expanded/collapsed sections

**Example:**
```typescript
const [activeTab, setActiveTab] = useState('dashboard');
const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
const [isModalOpen, setIsModalOpen] = useState(false);
```

---

## API Design

### RESTful Principles

- **Resource-based URLs**: `/api/prospects`, `/api/keywords`, `/api/rankings`
- **HTTP Methods**: GET (retrieve), POST (create), PUT (update), DELETE (remove)
- **Status Codes**: 200 (OK), 201 (Created), 400 (Bad Request), 404 (Not Found), 500 (Server Error)
- **Versioning**: `/api/v1/` for new endpoints

### API Response Format

```typescript
// Success Response
{
  "data": {
    "id": "...",
    "name": "...",
    ...
  },
  "success": true,
  "timestamp": "2025-11-17T10:30:00Z"
}

// Error Response
{
  "error": "Prospect not found",
  "code": "NOT_FOUND",
  "statusCode": 404,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Endpoint Categories

**Prospects:** CRUD operations for sales prospects
**Companies:** Business information management
**Keywords:** Keyword tracking and ranking data
**Rankings:** Current and historical ranking data
**Geo-Grids:** Geographic grid and local rankings
**Citations:** Business listing audits and management
**Reviews:** Customer review aggregation
**Insights:** AI-generated recommendations
**CRM:** Sales and activity management

---

## Security Considerations

### Frontend Security

- **Input Validation**: Validate user input before sending to API
- **XSS Prevention**: React automatically escapes content
- **CSRF Protection**: Implement token-based CSRF protection
- **Environment Variables**: Sensitive config stored in `.env`
- **HTTPS Only**: Enforce HTTPS in production

### Backend Security

- **Input Validation**: Validate all incoming requests
- **Rate Limiting**: Prevent brute force attacks
- **CORS**: Configure allowed origins
- **SQL Injection**: Use Prisma ORM (prevents SQL injection)
- **Authentication**: Implement JWT or session-based auth
- **Authorization**: Check user permissions before operations
- **Error Messages**: Don't expose sensitive info in error messages
- **Logging**: Log all important operations for audit trails

### Example: Input Validation

```typescript
// Frontend validation
const validateEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Backend validation with middleware
const validateProspectInput = (req, res, next) => {
  const { email, name } = req.body;
  if (!email || !validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  if (!name || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required' });
  }
  next();
};

app.post('/api/prospects', validateProspectInput, createProspectHandler);
```

---

## Scalability & Performance

### Frontend Performance

1. **Code Splitting**: Lazy load components with `React.lazy()`
2. **Image Optimization**: Use responsive images, WebP format
3. **Caching**: React Query handles API response caching
4. **Bundle Size**: Tree-shake unused code, minification
5. **Memoization**: Use `useMemo` and `React.memo` for expensive operations

### Backend Performance

1. **Database Indexing**: Index frequently queried fields
2. **Connection Pooling**: Reuse database connections
3. **Query Optimization**: Use Prisma's `select` to fetch only needed fields
4. **Pagination**: Limit results with skip/take
5. **Caching**: Implement Redis for frequently accessed data

### Example: Optimized Query

```typescript
// ❌ Fetches everything
const prospect = await prisma.prospect.findUnique({
  where: { id },
  include: { keywords: true, geoGrids: true, emailActivities: true },
});

// ✅ Fetches only what's needed
const prospect = await prisma.prospect.findUnique({
  where: { id },
  select: {
    id: true,
    name: true,
    email: true,
    keywords: { select: { id: true, keyword: true } },
  },
});
```

### Scaling Strategies

1. **Horizontal Scaling**: Run multiple backend instances behind a load balancer
2. **Database Scaling**: Switch to PostgreSQL in production for better performance
3. **Caching Layer**: Add Redis for frequently accessed data
4. **CDN**: Serve static assets from a CDN
5. **Monitoring**: Implement monitoring for performance tracking

---

## Summary

LocalRankAI follows modern architectural patterns with clear separation of concerns:

- **Frontend**: React with custom hooks and React Query for state management
- **Backend**: Express with service layer pattern for business logic
- **Database**: Prisma ORM for type-safe database access
- **Testing**: Comprehensive unit, integration, and E2E tests
- **Deployment**: Ready for containerization and cloud deployment

The architecture supports:
- ✅ Type safety throughout (TypeScript)
- ✅ Scalable service structure
- ✅ Easy testing and maintenance
- ✅ Clear data flow patterns
- ✅ Security best practices
- ✅ Performance optimization

**For specific implementation questions, refer to the API Documentation and Configuration Files documents.**

---

**Document Version:** 1.0
**Last Updated:** 2025-11-17
**Maintained By:** Development Team
