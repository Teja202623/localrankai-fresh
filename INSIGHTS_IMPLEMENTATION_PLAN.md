# Insights Implementation Plan for Geo Grid

## Current State Analysis

### Previous Project (localrankai) - ✅ WORKING IMPLEMENTATION

**Frontend Files:**
- `useInsights.ts` - React Query hooks for insights data management
- `InsightsPanel.tsx` - Component that displays insights with rich UI

**Backend Files:**
- `insights.service.ts` - Database insights management
- `insightsLiveData.service.ts` - Analyzes geo-grid data and generates AI-powered insights
- `insights.ts` (routes) - API endpoints

**Key Features in Previous Project:**
1. **Geo-Grid Analysis** (`analyzeGeoGridData`):
   - Processes grid cells to identify dominant areas (rank #1)
   - Identifies top 3 areas (rank #2-3)
   - Identifies gap areas (rank 4+ or not visible)
   - Calculates coverage percentages and domination rates

2. **AI-Powered Insights** (`generateGeoGridInsights`):
   - Uses OpenAI or Perplexity API to generate compelling insights
   - Creates JSON format with multiple fields:
     - Title, body, impact score
     - Urgency level (low/medium/high/critical)
     - Monetary impact (monthly/annual)
     - Success rate and timeframe
     - Psychological triggers (loss_aversion, scarcity, urgency, etc.)
     - Primary CTA with action type

3. **Template-Based Fallback** (`generateTemplateInsights`):
   - If no LLM available, generates 3 insights:
     - 🔴 RED: Critical areas (rank 5+)
     - 🟠 AMBER: Areas ranking 4-5
     - 🟢 GREEN: Dominant areas (rank 1-3)

4. **Database Storage**:
   - Stores insights in Prisma with full metadata
   - Returns cached insights from database
   - Endpoint: POST `/api/v1/insights/from-geogrid`

### Current Project (localrankai-fresh) - ⚠️ PARTIALLY IMPLEMENTED

**Frontend:**
- ✅ `useInsights.ts` exists with correct hooks and types
- ✅ `InsightsPanel.tsx` exists with UI components
- ⚠️ Has `GeoInsightsPanel` component that shows basic metrics (Grid Health, Best/Worst Cell, Top Competitor)
- ❌ NOT calling insights generation endpoint when geo-grid runs
- ❌ NOT integrating with `useRegenerateInsightsFromGeoGrid` mutation

**Backend:**
- ❌ NO `insightsLiveData.service.ts` (no geo-grid analysis)
- ❌ NO insights generation endpoint `/api/v1/insights/from-geogrid`
- ❌ NO template-based insight generation

**Current "Insights" in Geo Grid Tab:**
```
GeoInsightsPanel shows:
- Grid Health: {top3Pct}% of cells in top 3
- Best Cell: {bestCell rank}
- Worst Cell: {worstCell rank}
- Top Competitor: {topCompetitor.title}
- Action Hint: Generic text
```

These are STATIC METRICS, not AI-generated insights.

---

## What's Missing

### 1. Backend Geo-Grid Analysis Service
**File to Create:** `backend/src/services/insightsLiveData.service.ts`

Functions needed:
- `analyzeGeoGridData(gridData, targetBusinessName)` - Analyze grid structure
- `generateGeoGridInsights(gridData, targetBusinessName)` - Generate AI insights with fallback
- `generateTemplateInsights(analysis, gaps, targetName)` - Template-based generation
- `regenerateInsightsFromLiveData(gridData, targetBusinessName)` - Store in DB

### 2. Backend Insights Route
**File to Update/Create:** `backend/src/routes/api-v1.ts` or new file

Endpoint needed:
- `POST /api/v1/insights/from-geogrid` - Accept gridData + targetBusinessName, return insights

### 3. Frontend Integration
**File to Update:** `frontend/src/App.tsx` (GeoGridTab component)

Changes needed:
1. Call `useRegenerateInsightsFromGeoGrid` when "Run Scan" completes
2. Pass current `geoGridData` and selected business name
3. Subscribe to insights updates
4. Replace static GeoInsightsPanel with real insights display

### 4. Database Schema Update
**If using Prisma:**
- Ensure `Insight` model exists with all fields from previous project
- Fields: id, title, body, impact, urgency, monetaryImpact, actionItems, successRate, successTimeframe, psychologicalTrigger, primaryCTA, evidenceRefs, createdAt

---

## Implementation Steps

### Phase 1: Backend Insights Service (BACKEND)
1. Create `insightsLiveData.service.ts` with:
   - Geo-grid analysis logic
   - AI-powered insight generation
   - Template-based fallback
   - Suburb/location name reverse geocoding

2. Update `api-v1.ts` (or create insights.ts route) with:
   - POST `/api/v1/insights/from-geogrid` endpoint
   - Input validation (gridData + targetBusinessName)
   - Call generateGeoGridInsights and store in DB
   - Return generated insights

3. Verify Prisma schema has Insight model with all fields

### Phase 2: Frontend Integration (FRONTEND)
1. In `App.tsx` GeoGridTab:
   - After successful geo-grid fetch
   - Check if geoGridData exists
   - Call `useRegenerateInsightsFromGeoGrid` with { gridData, targetBusinessName }
   - Subscribe to insights updates

2. Update GeoInsightsPanel:
   - Display insights from database instead of static metrics
   - Show urgency badges, icons, and metadata
   - Include "Regenerate" button to re-run analysis

3. Optional: Add debug logging to verify data flow

### Phase 3: Testing & Refinement
1. Test workflow:
   - Search for keyword
   - Select business
   - Click Run Scan
   - Verify geo-grid loads
   - Verify insights are generated
   - Verify insights display in UI

2. Test edge cases:
   - No LLM API key (template fallback)
   - Business not found in grid
   - Invalid grid data

3. Performance:
   - Monitor API call time
   - Optimize reverse geocoding if needed

---

## Data Flow Diagram

```
User clicks "Run Scan"
    ↓
Geo-Grid API returns 25 cells with competitor data
    ↓
Frontend receives geoGridData + selectedBusiness
    ↓
Frontend calls useRegenerateInsightsFromGeoGrid({
  gridData: geoGridData,
  targetBusinessName: selectedBusiness.name
})
    ↓
Backend POST /api/v1/insights/from-geogrid
    ↓
analyzeGeoGridData(gridData, targetName)
  - Identify dominant areas (rank #1)
  - Identify top 3 areas (rank #2-3)
  - Identify gap areas (rank 4+)
  - Calculate coverage metrics
    ↓
generateGeoGridInsights(analysis)
  - Call LLM (OpenAI/Perplexity) with structured prompt
  - Falls back to generateTemplateInsights if LLM unavailable
    ↓
Store insights in Prisma database
    ↓
Return insights list
    ↓
Frontend receives insights, displays in GeoInsightsPanel
    ↓
User sees: Critical alerts, opportunities, defended areas with financial impact
```

---

## Code Comparison: Old vs New

### Old Project: Reverse Geocoding for Location Names
```typescript
const getLocationName = async (lat: number, lng: number): Promise<string> => {
  try {
    const result = await reverseGeocodeCoordinates(lat, lng);
    return result.formatted; // e.g., "Geelong, VIC"
  } catch (error) {
    return `Area (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
  }
};
```

This was used to convert grid cell coordinates to human-readable suburb names.

### Old Project: Insight Generation Template (RED/AMBER/GREEN)
```typescript
const redAreas = topGapAreas.filter(a => a.yourRank === null || a.yourRank > 5);
const amberAreas = topGapAreas.filter(a => a.yourRank && a.yourRank >= 4 && a.yourRank <= 5);
const greenAreas = [...analysis.dominantAreas, ...analysis.top3Areas];

// Creates 3 insights:
// 1. 🔴 CRITICAL: X Areas Need Immediate Attention
// 2. 🟠 HIGH PRIORITY: X Areas Ranking 4-5
// 3. 🟢 DEFEND: X Areas Where You Own Top 3
```

### Old Project: Financial Impact Calculation
```typescript
// Example from template insights
monetaryImpact: {
  monthly: 2500,
  annual: 30000,
  currency: "USD"
}

// This was hard-coded based on business type
// In new project, could be parameterized or calculated from grid coverage
```

---

## Key Differences in Implementation

| Aspect | Previous | Current |
|--------|----------|---------|
| **Trigger** | Manual "Regenerate" button | Auto-trigger after geo-grid scan |
| **Input** | Cached grid data from DB | Live geo-grid response data |
| **Output** | Global insights for all businesses | Business-specific insights from grid analysis |
| **UI Display** | InsightsPanel (full insights list) | GeoInsightsPanel (grid-specific metrics) |
| **Storage** | Persistent in database | Can cache or generate on-demand |
| **LLM Integration** | Optional, with template fallback | Same approach (optional + fallback) |

---

## Integration Points

### 1. When User Clicks "Run Scan"
Current flow:
```
setGridParams → refetchGeoGrid() → geoGridData updates
```

New flow:
```
setGridParams → refetchGeoGrid() → geoGridData updates → trigger insights generation
```

### 2. Mutation Hook Integration
```typescript
const regenerateInsightsMutation = useRegenerateInsightsFromGeoGrid();

// After geoGridData is loaded:
useEffect(() => {
  if (geoGridData?.grid?.length > 0 && selectedBusiness) {
    regenerateInsightsMutation.mutate({
      gridData: geoGridData,
      targetBusinessName: selectedBusiness.name
    });
  }
}, [geoGridData, selectedBusiness]);
```

### 3. Display Integration
Replace or supplement GeoInsightsPanel with:
```typescript
// Use insights from database
const { data: insights = [], isLoading: insightsLoading } = useInsights();

// Display in GeoInsightsPanel
<InsightsPanel insights={insights} isLoading={insightsLoading} />
```

---

## Files to Create/Modify

### Create:
- `backend/src/services/insightsLiveData.service.ts`
- `backend/src/routes/insights.ts` (if separate from api-v1.ts)

### Modify:
- `backend/src/routes/api-v1.ts` (add insights endpoint)
- `frontend/src/App.tsx` (integrate insights trigger + display)

### Already Exist (reuse):
- `frontend/src/api/useInsights.ts` ✅
- `frontend/src/components/InsightsPanel.tsx` ✅
- Prisma schema (hopefully already has Insight model) ✅

---

## Success Criteria

✅ When geo-grid scan completes, insights are auto-generated
✅ GeoInsightsPanel displays insights with:
  - Red/Amber/Green color-coded urgency
  - Specific location names (suburbs)
  - Competitor names and rank positions
  - Financial impact (if LLM provides)
  - Action hints with psychological triggers
✅ "Regenerate" button re-runs insights analysis
✅ Insights persist in database
✅ Fallback to template insights if LLM unavailable
✅ No breaking changes to existing geo-grid functionality

---

## Timeline Estimate

- **Phase 1 (Backend):** 30-45 minutes
- **Phase 2 (Frontend):** 30-45 minutes
- **Phase 3 (Testing):** 15-30 minutes
- **Total:** ~2-2.5 hours

---

## Notes

1. **Suburb Names:** The old project used Google Reverse Geocoding API. Consider if we want to implement this or use approximate names based on coordinates.

2. **LLM Cost:** Each grid scan could generate 2-3 insights via LLM. This adds API cost. Template fallback is always available.

3. **Database Growth:** Each geo-grid scan generates new insights. Consider cleanup strategy for old insights.

4. **Caching:** Current `useInsights` hook has `staleTime: 10 minutes`. After insights generation, the hook will auto-refetch when stale.

5. **Mobile Considerations:** InsightsPanel is responsive. GeoInsightsPanel should also be mobile-friendly.
