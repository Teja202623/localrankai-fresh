# API Documentation

**Project:** LocalRankAI - CRM & Local SEO Ranking Platform
**Base URL:** `http://localhost:3001` (development)
**API Version:** v1
**Last Updated:** 2025-11-17
**Status:** Complete & Production Ready

---

## Table of Contents

1. [API Overview](#api-overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [Request/Response Format](#requestresponse-format)
4. [Common Status Codes](#common-status-codes)
5. [Error Handling](#error-handling)
6. [Rankings API](#rankings-api)
7. [Geo-Grid API](#geo-grid-api)
8. [Insights API](#insights-api)
9. [CRM API](#crm-api)
10. [Prospects API](#prospects-api)
11. [Companies API](#companies-api)
12. [Keywords API](#keywords-api)
13. [Citations API](#citations-api)
14. [Reviews API](#reviews-api)
15. [Tasks API](#tasks-api)
16. [Rate Limiting](#rate-limiting)
17. [Pagination](#pagination)

---

## API Overview

### Base Configuration

```
Protocol: HTTP/HTTPS
Base URL: http://localhost:3001
Content-Type: application/json
Accept: application/json
```

### Versioning

- **v1** - Current API version at `/api/v1`
- **Legacy** - Older endpoints at `/api/` (being phased out)

### Available Endpoints

| Category | Endpoint | Status |
|----------|----------|--------|
| Rankings | `/api/v1/rankings` | ✅ Active |
| Geo-Grid | `/api/v1/geo-grid` | ✅ Active |
| Insights | `/api/v1/insights` | ✅ Active |
| CRM | `/api/crm` | ✅ Active |
| Prospects | `/api/prospects` | ✅ Active |
| Companies | `/api/companies` | ✅ Active |
| Keywords | `/api/keywords` | ✅ Active |
| Citations | `/api/citations` | ✅ Active |
| Reviews | `/api/reviews` | ✅ Active |
| Tasks | `/api/tasks` | ✅ Active |

---

## Authentication & Authorization

### Current Implementation

The system uses **tenant-based isolation**. All requests must include:

```bash
# Via Header
X-Tenant-ID: demo-tenant

# Or via Environment Variable
VITE_DEFAULT_TENANT_ID=demo-tenant
```

### Future Authentication

For future production deployments, implement:

```bash
# JWT Bearer Token
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# API Key
X-API-Key: sk_live_xxxxxxxxxxxxxxxxxxxxxxxx
```

### Permission Levels (Future)

```typescript
// Admin: Full access
// Manager: Create, read, update prospects
// Sales: Read prospects, log activities
// Viewer: Read-only access
```

---

## Request/Response Format

### Standard Request

```bash
curl -X GET http://localhost:3001/api/v1/rankings \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: demo-tenant"
```

### Standard Response (Success)

```json
{
  "success": true,
  "data": {
    "id": "123",
    "name": "Example",
    ...
  },
  "message": "Success",
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Standard Response (Error)

```json
{
  "success": false,
  "error": "Prospect not found",
  "code": "NOT_FOUND",
  "statusCode": 404,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Response Envelope

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  statusCode: number;
  timestamp: string;
}
```

---

## Common Status Codes

| Code | Name | Meaning |
|------|------|---------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Not authorized to access resource |
| 404 | Not Found | Resource not found |
| 422 | Unprocessable Entity | Validation error |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |
| 503 | Service Unavailable | Server temporarily unavailable |

---

## Error Handling

### Error Response Format

```json
{
  "success": false,
  "error": "Invalid keyword parameter",
  "code": "VALIDATION_ERROR",
  "statusCode": 400,
  "details": {
    "field": "keyword",
    "message": "Keyword must be at least 2 characters"
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `NOT_FOUND` | 404 | Resource does not exist |
| `UNAUTHORIZED` | 401 | Missing authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `CONFLICT` | 409 | Resource already exists |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
| `SERVICE_UNAVAILABLE` | 503 | External service down |

### Frontend Error Handling

```typescript
// api/client.ts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const errorCode = error.response?.data?.code;

    if (status === 401) {
      // Handle unauthorized - redirect to login
    } else if (status === 429) {
      // Handle rate limit
    } else {
      // Handle other errors
    }

    return Promise.reject(error);
  }
);
```

---

## Rankings API

### Get Rankings

Returns current keyword rankings for a prospect.

**Endpoint:** `GET /api/v1/rankings`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect ID |
| `keyword` | string | No | Filter by keyword |
| `device` | string | No | `desktop` or `mobile` |
| `limit` | number | No | Results per page (default: 50) |
| `offset` | number | No | Pagination offset (default: 0) |

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/v1/rankings?prospectId=123&device=desktop" \
  -H "Content-Type: application/json"
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "rank-1",
      "keyword": "plumber werribee",
      "rank": 12,
      "url": "https://example.com",
      "searchLocation": 2840,
      "device": "desktop",
      "date": "2025-11-17",
      "trend": "up"
    },
    {
      "id": "rank-2",
      "keyword": "blocked drain melbourne",
      "rank": 18,
      "url": "https://example.com/blocked",
      "searchLocation": 2840,
      "device": "desktop",
      "date": "2025-11-17",
      "trend": "stable"
    }
  ],
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Get Geo-Grid Rankings

Returns rankings distributed across a geographic grid.

**Endpoint:** `GET /api/v1/rankings/grid`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `keyword` | string | Yes | Keyword to track |
| `center_lat` | number | Yes | Grid center latitude |
| `center_lng` | number | Yes | Grid center longitude |
| `grid_size` | number | Yes | Grid dimensions (3, 5, 7, etc.) |
| `radius_km` | number | Yes | Grid radius in kilometers |
| `device` | string | No | `desktop` or `mobile` |
| `target_place_id` | string | Yes | Google Place ID to target |

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/v1/rankings/grid" \
  -G \
  -d "keyword=plumber werribee" \
  -d "center_lat=-37.905" \
  -d "center_lng=144.661" \
  -d "grid_size=3" \
  -d "radius_km=5" \
  -d "device=desktop" \
  -d "target_place_id=ChIJG_C86EeF1moR2P33-5uSuNU"
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "grid": [
      {
        "cellId": "0,0",
        "lat": -37.895,
        "lng": 144.671,
        "rank": 5,
        "targetFound": true,
        "title": "After Hours Plumbing Melbourne",
        "aggregatedRanks": [5, 7, 6, 12, 8]
      },
      {
        "cellId": "0,1",
        "lat": -37.895,
        "lng": 144.661,
        "rank": 12,
        "targetFound": true,
        "title": "After Hours Plumbing Melbourne",
        "aggregatedRanks": [12, 15, 11, 18, 14]
      }
      // ... more cells
    ],
    "summary": {
      "bestRank": 5,
      "avgRank": 10.5,
      "top3Count": 12,
      "appearances": 25,
      "gridHealth": 48
    }
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## Geo-Grid API

### Get Geo-Grids

Returns all geographic grids for analysis.

**Endpoint:** `GET /api/geo-grids`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect |
| `status` | string | No | Filter by status |

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/geo-grids?prospectId=123"
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "grid-1",
      "prospectId": "123",
      "centerLat": -37.905,
      "centerLng": 144.661,
      "gridSize": 3,
      "radiusKm": 5,
      "cellCount": 9,
      "topThreeCount": 4,
      "averageRank": 8.5,
      "gridHealth": 44.4,
      "createdAt": "2025-11-10T10:30:00Z",
      "updatedAt": "2025-11-17T10:30:00Z"
    }
  ],
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Create Geo-Grid

Create a new geographic grid for tracking.

**Endpoint:** `POST /api/geo-grids`

**Request Body:**

```json
{
  "prospectId": "123",
  "centerLat": -37.905,
  "centerLng": 144.661,
  "gridSize": 3,
  "radiusKm": 5
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "grid-1",
    "prospectId": "123",
    "centerLat": -37.905,
    "centerLng": 144.661,
    "gridSize": 3,
    "radiusKm": 5,
    "cellCount": 9,
    "createdAt": "2025-11-17T10:30:00Z"
  },
  "statusCode": 201,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## Insights API

### Get Insights

Returns AI-generated insights and recommendations.

**Endpoint:** `GET /api/v1/insights`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect |
| `type` | string | No | opportunity, threat, recommendation |
| `severity` | string | No | low, medium, high |

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/v1/insights?prospectId=123&type=opportunity"
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "insight-1",
      "prospectId": "123",
      "title": "Map Pack Drop - Werribee",
      "description": "Dropped from position #4 to #7 for 'plumber werribee'",
      "type": "threat",
      "severity": "high",
      "actionItems": [
        "Update business hours on GMB",
        "Increase local citations",
        "Request more reviews"
      ],
      "createdAt": "2025-11-17T10:30:00Z"
    },
    {
      "id": "insight-2",
      "prospectId": "123",
      "title": "Citation Opportunity - TrueLocal",
      "description": "Add business to TrueLocal for local SEO boost",
      "type": "opportunity",
      "severity": "medium",
      "actionItems": [
        "Create TrueLocal listing",
        "Ensure NAP consistency"
      ],
      "createdAt": "2025-11-16T10:30:00Z"
    }
  ],
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Regenerate Insights

Regenerate insights from current data.

**Endpoint:** `POST /api/v1/insights/regenerate`

**Request Body:**

```json
{
  "prospectId": "123"
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "123",
    "insights": [
      // ... regenerated insights
    ],
    "generatedAt": "2025-11-17T10:30:00Z"
  },
  "statusCode": 201,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Generate Insights from Geo-Grid

Generate insights based on geo-grid data.

**Endpoint:** `POST /api/v1/insights/from-geogrid`

**Request Body:**

```json
{
  "gridData": {
    "grid": [
      // ... grid cell data
    ]
  },
  "targetBusinessName": "After Hours Plumbing Melbourne"
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "insights": [
      {
        "title": "Low coverage in northern suburb",
        "description": "Rankings drop significantly north of the CBD",
        "type": "threat",
        "actionItems": ["Expand citation strategy north"]
      }
    ]
  },
  "statusCode": 201,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## CRM API

### Get CRM Dashboard Data

Returns comprehensive CRM metrics and pipeline data.

**Endpoint:** `GET /api/crm/dashboard`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect |
| `status` | string | No | Prospect status |

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/crm/dashboard"
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "prospectCount": 25,
    "totalValue": 150000,
    "pipeline": {
      "new": 5,
      "qualified": 8,
      "negotiating": 7,
      "closedWon": 3,
      "closedLost": 2
    },
    "recentActivities": [
      {
        "id": "activity-1",
        "prospectId": "123",
        "type": "call",
        "date": "2025-11-17T10:30:00Z",
        "notes": "Discussed service packages"
      }
    ],
    "topProspects": [
      {
        "id": "123",
        "name": "ABC Plumbing",
        "value": 50000,
        "status": "negotiating"
      }
    ]
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Log CRM Activity

Record a call or email activity.

**Endpoint:** `POST /api/crm/activity`

**Request Body:**

```json
{
  "prospectId": "123",
  "type": "call",
  "status": "completed",
  "duration": 1800,
  "notes": "Discussed pricing and timeline"
}
```

**Or for email:**

```json
{
  "prospectId": "123",
  "type": "email",
  "status": "sent",
  "subject": "Local SEO Strategy Proposal",
  "body": "Hi [Name], here's our proposed strategy..."
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "activity-1",
    "prospectId": "123",
    "type": "call",
    "status": "completed",
    "duration": 1800,
    "completedAt": "2025-11-17T10:30:00Z"
  },
  "statusCode": 201,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## Prospects API

### Get Prospects

List all prospects with filtering.

**Endpoint:** `GET /api/prospects`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | new, qualified, negotiating, closed-won, closed-lost |
| `salesStatus` | string | No | lead, opportunity, customer |
| `search` | string | No | Search by name or email |
| `limit` | number | No | Results per page (default: 50) |
| `offset` | number | No | Pagination offset |

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/prospects?status=qualified&salesStatus=opportunity"
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "123",
      "name": "ABC Plumbing",
      "email": "contact@abcplumbing.com",
      "phone": "+61 3 9999 1234",
      "status": "qualified",
      "salesStatus": "opportunity",
      "estimatedValue": 50000,
      "targetBusinessName": "ABC Plumbing Werribee",
      "targetPlaceId": "ChIJ...",
      "createdAt": "2025-11-10T10:30:00Z",
      "updatedAt": "2025-11-17T10:30:00Z"
    }
  ],
  "total": 8,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Get Prospect by ID

**Endpoint:** `GET /api/prospects/:id`

**Example Request:**

```bash
curl -X GET "http://localhost:3001/api/prospects/123"
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "123",
    "name": "ABC Plumbing",
    "email": "contact@abcplumbing.com",
    "phone": "+61 3 9999 1234",
    "status": "qualified",
    "salesStatus": "opportunity",
    "estimatedValue": 50000,
    "targetBusinessName": "ABC Plumbing Werribee",
    "targetPlaceId": "ChIJ...",
    "rankings": [
      // ... ranking data
    ],
    "activities": [
      // ... call and email activities
    ],
    "createdAt": "2025-11-10T10:30:00Z",
    "updatedAt": "2025-11-17T10:30:00Z"
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Create Prospect

**Endpoint:** `POST /api/prospects`

**Request Body:**

```json
{
  "name": "XYZ Plumbing",
  "email": "contact@xyzplumbing.com",
  "phone": "+61 3 9999 5678",
  "status": "new",
  "salesStatus": "lead",
  "targetBusinessName": "XYZ Plumbing Melbourne",
  "targetPlaceId": "ChIJ..."
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "124",
    "name": "XYZ Plumbing",
    "email": "contact@xyzplumbing.com",
    "phone": "+61 3 9999 5678",
    "status": "new",
    "salesStatus": "lead",
    "createdAt": "2025-11-17T10:30:00Z"
  },
  "statusCode": 201,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Update Prospect

**Endpoint:** `PUT /api/prospects/:id`

**Request Body:**

```json
{
  "status": "qualified",
  "salesStatus": "opportunity",
  "estimatedValue": 75000
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "124",
    "name": "XYZ Plumbing",
    "status": "qualified",
    "salesStatus": "opportunity",
    "estimatedValue": 75000,
    "updatedAt": "2025-11-17T10:30:00Z"
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Delete Prospect

**Endpoint:** `DELETE /api/prospects/:id`

**Example Request:**

```bash
curl -X DELETE "http://localhost:3001/api/prospects/124"
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "id": "124",
    "message": "Prospect deleted successfully"
  },
  "statusCode": 200,
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## Companies API

### Get Companies

**Endpoint:** `GET /api/companies`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `search` | string | No | Search by name |
| `limit` | number | No | Results per page |
| `offset` | number | No | Pagination offset |

### Create Company

**Endpoint:** `POST /api/companies`

**Request Body:**

```json
{
  "name": "XYZ Business",
  "website": "https://xyz.com",
  "phone": "+61 3 9999 5678",
  "email": "info@xyz.com",
  "address": "123 Main St",
  "city": "Melbourne",
  "state": "VIC",
  "zipCode": "3000"
}
```

### Update Company

**Endpoint:** `PUT /api/companies/:id`

### Delete Company

**Endpoint:** `DELETE /api/companies/:id`

---

## Keywords API

### Get Keywords

**Endpoint:** `GET /api/keywords`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect |
| `keyword` | string | No | Filter by keyword |
| `device` | string | No | desktop or mobile |

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "kw-1",
      "prospectId": "123",
      "keyword": "plumber werribee",
      "device": "desktop",
      "currentRank": 12,
      "targetRank": 5,
      "trend": "down",
      "createdAt": "2025-11-10T10:30:00Z"
    }
  ],
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Create Keyword

**Endpoint:** `POST /api/keywords`

**Request Body:**

```json
{
  "prospectId": "123",
  "keyword": "emergency plumber melbourne",
  "device": "desktop",
  "locationCode": 2840,
  "targetRank": 5
}
```

---

## Citations API

### Get Citation Audits

**Endpoint:** `GET /api/citations`

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "audit-1",
      "prospectId": "123",
      "completedAt": "2025-11-17T10:30:00Z",
      "overallScore": 85.5,
      "citations": [
        {
          "id": "cit-1",
          "source": "Google My Business",
          "businessName": "ABC Plumbing",
          "phone": "+61 3 9999 1234",
          "consistency": 100,
          "status": "present"
        },
        {
          "id": "cit-2",
          "source": "Yelp",
          "businessName": "ABC Plumbing",
          "phone": "+61 3 9999 1200",
          "consistency": 67,
          "status": "mismatch",
          "issues": ["Phone number mismatch"]
        }
      ]
    }
  ],
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## Reviews API

### Get Reviews

**Endpoint:** `GET /api/reviews`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect |
| `minRating` | number | No | Minimum rating (1-5) |
| `sentiment` | string | No | positive, neutral, negative |

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "rev-1",
      "prospectId": "123",
      "author": "John Smith",
      "rating": 5,
      "content": "Excellent service, highly recommended!",
      "source": "Google",
      "sentiment": "positive",
      "publishedAt": "2025-11-15T10:30:00Z"
    }
  ],
  "summary": {
    "totalReviews": 45,
    "averageRating": 4.6,
    "positiveSentiment": 40,
    "neutralSentiment": 4,
    "negativeSentiment": 1
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

---

## Tasks API

### Get Tasks

**Endpoint:** `GET /api/tasks`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prospectId` | string | No | Filter by prospect |
| `status` | string | No | pending, in-progress, completed |
| `priority` | string | No | low, medium, high |

### Create Task

**Endpoint:** `POST /api/tasks`

**Request Body:**

```json
{
  "prospectId": "123",
  "title": "Follow up on proposal",
  "description": "Call ABC Plumbing about local SEO proposal",
  "priority": "high",
  "dueDate": "2025-11-20T10:30:00Z",
  "impact": 4,
  "effort": 2
}
```

### Update Task

**Endpoint:** `PUT /api/tasks/:id`

**Request Body:**

```json
{
  "status": "completed",
  "completedAt": "2025-11-17T10:30:00Z"
}
```

---

## Rate Limiting

### Rate Limit Rules

- **Authenticated Requests:** 1000 requests per hour
- **Unauthenticated Requests:** 100 requests per hour
- **Search Endpoints:** 50 requests per minute

### Rate Limit Headers

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1700235000
```

### Handling Rate Limits

When rate limit is exceeded (429 status):

```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "code": "RATE_LIMIT_EXCEEDED",
  "statusCode": 429,
  "retryAfter": 60
}
```

**Implement exponential backoff:**

```typescript
async function apiCallWithRetry(fn: Function, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (error.statusCode === 429 && i < maxRetries - 1) {
        const waitTime = Math.pow(2, i) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, waitTime));
      } else {
        throw error;
      }
    }
  }
}
```

---

## Pagination

### Pagination Parameters

All list endpoints support pagination:

```bash
# Get page 2 with 25 items per page
curl "http://localhost:3001/api/prospects?limit=25&offset=25"
```

### Pagination Response

```json
{
  "success": true,
  "data": [ /* items */ ],
  "pagination": {
    "limit": 25,
    "offset": 25,
    "total": 100,
    "hasMore": true,
    "totalPages": 4,
    "currentPage": 2
  },
  "timestamp": "2025-11-17T10:30:00Z"
}
```

### Cursor-based Pagination (Alternative)

For large datasets, use cursor-based pagination:

```bash
# Initial request
curl "http://localhost:3001/api/prospects?limit=50"

# Next page using cursor
curl "http://localhost:3001/api/prospects?limit=50&cursor=abc123"
```

---

## API Integration Examples

### Using Frontend Hooks

```typescript
// Fetch rankings
const { data: rankings, isLoading, error } = useRankings({
  prospectId: '123',
  keyword: 'plumber werribee',
  device: 'desktop',
});

// Fetch geo-grid
const { data: gridData } = useGeoGrid({
  keyword: 'plumber werribee',
  center_lat: -37.905,
  center_lng: 144.661,
  grid_size: 3,
  radius_km: 5,
  target_place_id: 'ChIJ...',
});

// Fetch insights
const { data: insights } = useInsights();
```

### Using Raw Axios

```typescript
import { apiClient } from '@/api/client';

// Get rankings
const rankings = await apiClient.get('/api/v1/rankings', {
  params: { prospectId: '123' },
});

// Create prospect
const newProspect = await apiClient.post('/api/prospects', {
  name: 'New Business',
  email: 'contact@newbusiness.com',
});

// Update prospect
const updated = await apiClient.put('/api/prospects/123', {
  status: 'qualified',
});
```

### Error Handling

```typescript
try {
  const data = await apiClient.get('/api/prospects');
  // Handle success
} catch (error) {
  if (error.response?.status === 404) {
    console.error('Prospect not found');
  } else if (error.response?.status === 429) {
    console.error('Rate limit exceeded');
  } else {
    console.error('API error:', error.message);
  }
}
```

---

## API Testing

### Using cURL

```bash
# Test rankings endpoint
curl -v http://localhost:3001/api/v1/rankings

# Test with query parameters
curl -v "http://localhost:3001/api/v1/rankings?prospectId=123"

# Test POST request
curl -X POST http://localhost:3001/api/prospects \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'
```

### Using Postman

1. Import collection from documentation
2. Set base URL to `http://localhost:3001`
3. Configure environment variables
4. Run requests and view responses

### Using REST Client (VS Code)

Create `requests.http` file:

```http
### Get all prospects
GET http://localhost:3001/api/prospects

### Get specific prospect
GET http://localhost:3001/api/prospects/123

### Create prospect
POST http://localhost:3001/api/prospects
Content-Type: application/json

{
  "name": "Test Business",
  "email": "test@example.com"
}

### Update prospect
PUT http://localhost:3001/api/prospects/123
Content-Type: application/json

{
  "status": "qualified"
}
```

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-17 | Initial API documentation |

---

**API Status:** ✅ Production Ready
**Last Updated:** 2025-11-17
**Maintained By:** Development Team
