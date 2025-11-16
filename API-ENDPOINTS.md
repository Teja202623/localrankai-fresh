# LocalRankAI API Endpoints

Complete reference of all working API endpoints as of 2025-11-16.

## Health & Status

### GET /health
Check backend health status.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-16T10:56:19.657Z",
  "service": "backend"
}
```

---

## Rankings & SEO Data

### GET /api/v1/rankings
Get ranking data for keywords.

**Query Parameters:**
- `keyword` (string) - Keyword to search for (required)
- `location_code` (number) - Location code, default: 2840 (Melbourne)
- `device` (string) - Device type: "desktop" or "mobile", default: "desktop"

**Example:**
```bash
curl "http://localhost:3001/api/v1/rankings?keyword=plumber%20werribee&location_code=2840&device=desktop"
```

**Response:**
```json
[
  {
    "keyword": "plumber werribee",
    "rank": 12,
    "url": "https://royalplumbing.example",
    "search_location": "Melbourne",
    "device": "desktop",
    "date": "2025-11-16"
  },
  {
    "keyword": "emergency plumber",
    "rank": 8,
    "url": "https://royalplumbing.example/emergency",
    "search_location": "Melbourne",
    "device": "desktop",
    "date": "2025-11-16"
  }
]
```

### GET /api/v1/rankings/grid
Get geo-grid SERP data for geographic analysis.

**Query Parameters:**
- `keyword` (string) - Keyword to search for (required)
- `center_lat` (number) - Center latitude
- `center_lng` (number) - Center longitude
- `grid_size` (number) - Grid size (3, 5, 7, etc.)
- `radius_km` (number) - Radius in kilometers
- `device` (string) - Device type
- `target_name` (string) - Target business name
- `target_place_id` (string) - Google Place ID

---

## Prospects & CRM

### GET /api/prospects
Get all prospects with optional filtering.

**Query Parameters:**
- `status` (string) - Filter by status (new, contacted, interested, etc.)
- `salesStatus` (string) - Filter by sales status
- `companyId` (string) - Filter by company ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "cmi12vmt10007jp462hfct7vw",
      "name": "Mike Chen",
      "email": "mike@techstartup.com",
      "phone": "512-555-3001",
      "trade": null,
      "website": "www.techstartup.io",
      "companyId": "cmi12vmsx0001jp46h6t9y31s",
      "primarySuburb": "Austin",
      "googleRank": 18,
      "reviewCount": 15,
      "rating": 4.2,
      "gridHealth": 45,
      "status": "new",
      "salesStatus": "new",
      "emailsSentCount": 1,
      "emailsOpenedCount": 0,
      "callsScheduledCount": 0,
      "callsCompletedCount": 0,
      "company": {
        "id": "cmi12vmsx0001jp46h6t9y31s",
        "name": "Blue Ocean Tech",
        "website": "www.blueoceantech.io",
        "industry": "IT Services"
      }
    }
  ],
  "count": 3
}
```

### GET /api/crm/dashboard/metrics
Get CRM dashboard metrics aggregated from prospects.

**Response:**
```json
{
  "prospects": {
    "total": 3,
    "contacted": 1,
    "interested": 1,
    "closedWon": 1,
    "conversionRate": "33.3%"
  },
  "customers": {
    "total": 1,
    "monthlyRevenue": 5000
  },
  "emails": {
    "sent": 6,
    "opened": 3,
    "replied": 0,
    "openRate": "50.0%",
    "replyRate": "0.0%"
  },
  "calls": {
    "scheduled": 1,
    "completed": 0
  }
}
```

### GET /api/crm/pipeline
Get pipeline stage distribution.

**Response:**
```json
{
  "pipeline": {
    "new": 1,
    "contacted": 1,
    "replied": 1,
    "scheduled": 1,
    "called": 0,
    "proposal": 1,
    "closed_won": 0,
    "closed_lost": 0
  },
  "total": 3,
  "conversionRate": "0.0%"
}
```

### GET /api/crm/leads
Get filtered prospects/leads.

**Query Parameters:**
- `status` (string) - Filter by status
- `salesStatus` (string) - Filter by sales status
- `companyId` (string) - Filter by company

---

## Citations

### GET /api/v1/citations/audit
Get citation audit data with quality scores.

**Query Parameters:**
- `tenantId` (string) - Tenant ID, default: "demo-tenant"

**Response:**
```json
{
  "tenantId": "demo-tenant",
  "runAt": "2025-11-16T10:56:19.657Z",
  "summary": {
    "total": 15,
    "present": 12,
    "mismatched": 2,
    "missing": 1,
    "avgConsistency": 88
  },
  "citations": [
    {
      "source": "Yellow Pages AU",
      "listingUrl": "https://www.yellowpages.com.au/business/melbourne-vic/royal-plumbing",
      "name": "Royal Plumbing",
      "address": "123 Queen St, Melbourne VIC 3000",
      "phone": "(03) 9123 4567",
      "status": "present",
      "consistencyPct": 100,
      "issues": [],
      "duplicate": false,
      "opportunityScore": 0.81,
      "recommendation": "Fully optimized and consistent"
    }
  ]
}
```

---

## Reviews

### GET /api/v1/reviews
Get reviews data including ratings and review count.

**Query Parameters:**
- `tenantId` (string) - Tenant ID, default: "demo-tenant"

**Response:**
```json
{
  "tenantId": "demo-tenant",
  "ratingAvg": 4.6,
  "reviewCount": 184,
  "reviews": [
    {
      "reviewer": "Sarah M.",
      "rating": 5,
      "comment": "Excellent service, very professional",
      "source": "Google",
      "publishedAt": "2025-11-15"
    }
  ],
  "sandbox": false,
  "fetchedAt": "2025-11-16T10:56:19.657Z"
}
```

### POST /api/v1/reviews/campaign
Send review campaign (SMS or email).

**Query Parameters:**
- `tenantId` (string) - Tenant ID

**Request Body:**
```json
{
  "channel": "sms",
  "message": "Thanks for choosing us! Please leave a review",
  "sandbox": true,
  "recipients": [
    {
      "name": "Test User",
      "phone": "+61400000000",
      "consent": true
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "campaignId": "camp_1763290579657",
  "status": "started",
  "createdAt": "2025-11-16T10:56:19.657Z"
}
```

---

## Insights

### GET /api/v1/insights
Get AI-generated insights.

**Query Parameters:**
- `tenantId` (string) - Tenant ID, default: "demo-tenant"

**Response:**
```json
[
  {
    "title": "Ranking Drop Alert",
    "urgency": "high",
    "impact": "Revenue Impact: -$2,400/mo",
    "cta": "View Ranking Analysis"
  }
]
```

---

## Tasks

### GET /api/v1/tasks
Get smart tasks.

**Response:**
```json
[
  {
    "title": "Update Service Hours",
    "status": "pending",
    "owner": "Team"
  }
]
```

---

## Server Status

**Backend Server:**
- URL: http://localhost:3001
- Status: ✅ Running
- Node Version: v24.11.0

**Frontend Server:**
- URL: http://localhost:5175
- Status: ✅ Running
- Vite Version: v7.2.2

---

## Testing All Endpoints

Run the following commands to test all endpoints:

```bash
# Health check
curl http://localhost:3001/health

# Rankings
curl "http://localhost:3001/api/v1/rankings?keyword=plumber%20werribee"

# Prospects
curl http://localhost:3001/api/prospects

# CRM
curl http://localhost:3001/api/crm/dashboard/metrics
curl http://localhost:3001/api/crm/pipeline

# Citations
curl "http://localhost:3001/api/v1/citations/audit?tenantId=demo-tenant"

# Reviews
curl "http://localhost:3001/api/v1/reviews?tenantId=demo-tenant"

# Insights
curl "http://localhost:3001/api/v1/insights"

# Tasks
curl "http://localhost:3001/api/v1/tasks"
```

---

## Status Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Rankings API | ✅ Working | Returns 2 sample keywords |
| Geo-Grid Data | ✅ Working | Geographic SERP analysis |
| Prospects/CRM | ✅ Working | 3 sample prospects in database |
| Citations | ✅ Working | Mock citation audit data |
| Reviews | ✅ Working | Mock review data, 4.6 avg rating |
| Insights | ✅ Working | AI-generated insights |
| Tasks | ✅ Working | Smart task generation |
| DataForSEO | ⚠️ Configured | Real SERP data pending network connectivity |
| SendGrid | ✅ Configured | Email campaigns ready |

---

Generated: 2025-11-16 10:56 UTC
