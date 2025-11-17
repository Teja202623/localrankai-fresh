# Geo Grid Keyword Synchronization Fix

## Problem Statement

When users clicked "Run Scan" on the Geo Grid tab, the keyword parameter was not being passed to the backend API, resulting in an empty keyword (`""`) in the response. This caused the grid to return 0 cells instead of the expected 25 (5x5 grid).

### Root Cause

The application had a `tempKeyword` state to prevent API calls on every keystroke. However, when the "Run Scan" button was clicked:

1. Frontend called `setGridParams()` to update the keyword asynchronously
2. Frontend immediately called `refetchGeoGrid()`
3. The refetch happened before React batched and applied the state update
4. The API received the old (empty) keyword value

This is a classic **async state update timing issue** in React.

## Solution Overview

We implemented a two-pronged approach:

### 1. Frontend: Proper State Synchronization (App.tsx)

**Added a refetch coordination flag:**
```typescript
const [shouldRefetch, setShouldRefetch] = useState(false);
```

**Added an effect to handle refetch after state updates:**
```typescript
useEffect(() => {
  if (shouldRefetch) {
    console.log("[App.tsx useEffect] Refetching after gridParams update with keyword:", gridParams.keyword);
    refetchGeoGrid();
    setShouldRefetch(false);
  }
}, [shouldRefetch, gridParams.keyword, refetchGeoGrid]);
```

**Updated the onRefresh handler:**
```typescript
onRefresh={(tempKeywordValue?: string) => {
  if (tempKeywordValue !== undefined) {
    console.log("[App.tsx onRefresh] Updating params with keyword:", tempKeywordValue);
    setGridParams(prev => ({
      ...prev,
      keyword: tempKeywordValue
    }));
    // Signal that we should refetch after state update
    setShouldRefetch(true);
  } else {
    // Just refetch with current params if no keyword value provided
    console.log("[App.tsx onRefresh] Refetching without keyword update");
    refetchGeoGrid();
  }
}}
```

**How it works:**
1. User enters keyword in the "Search term" input field (updates `tempKeyword` state, NOT `gridParams`)
2. User selects a business from the dropdown
3. User clicks "Run Scan" button
4. `onRefresh()` is called with `tempKeywordValue`
5. Frontend updates `gridParams` with the new keyword
6. Frontend sets `setShouldRefetch(true)` flag
7. The `useEffect` hook detects the flag change
8. After React batches state updates, the effect triggers `refetchGeoGrid()`
9. `useGeoGrid` hook now has the updated `gridParams` with the correct keyword

### 2. Backend: Return Actual Processed Keyword (api-v1.ts:274)

**Changed the response to return the actual keyword used:**

**Before:**
```typescript
const response = {
  tenantId,
  keyword,  // Raw query param (could be undefined/empty)
  // ... other fields
};
```

**After:**
```typescript
const response = {
  tenantId,
  keyword: keywordStr,  // Actual keyword used by backend
  // ... other fields
};
```

**Why this matters:**
- The backend parses the query parameter: `const keywordStr = typeof keyword === 'string' ? keyword : 'plumber';`
- By returning `keywordStr` instead of the raw `keyword`, the response confirms what the backend actually processed
- This serves as verification and debugging aid
- Frontend can trust the response keyword is what was actually used

## Files Modified

1. **frontend/src/App.tsx**
   - Added `shouldRefetch` state variable (line 264)
   - Added `useEffect` hook for coordinated refetch (lines 272-279)
   - Updated `onRefresh` handler to use the flag (lines 464-480)

2. **backend/src/routes/api-v1.ts**
   - Changed response keyword from raw `keyword` to processed `keywordStr` (line 274)

## Benefits

1. **Eliminates async timing issues** - Effect ensures state is updated before refetch
2. **Single source of truth** - Backend confirms what keyword was actually used
3. **Better debugging** - Console logs trace the entire flow
4. **Prevents API spam** - `tempKeyword` state still prevents calls on every keystroke
5. **Robust verification** - Response data verifies correct parameters were received

## Testing Evidence

### Console Log Flow:
```
[App.tsx onRefresh] Updating params with keyword: Plumber
[App.tsx useEffect] Refetching after gridParams update with keyword: Plumber
[useGeoGrid] Fetching grid data with params: {keyword: 'Plumber', ...}
[useGeoGrid] Raw axios response: {status: 200, ...}
Response.data: {... keyword: 'Plumber', gridSize: 5, ...}
[useGeoGrid] Grid cells count: 25
[displayCells] useMemo recalculated: 25 cells
[GeoGridMapPanel] Rendering with 25 cells, keyword: Plumber
[GeoGridMapPanel] Rendering marker for cell 0,0 at [...]
... (25 markers rendered)
```

### Visual Result:
- Grid properly displays 5x5 grid with 25 cells
- Map shows all grid coordinates with ranking colors
- Business list shows statistics (Grid %, Best rank, Avg rank)
- Competitors are properly ranked within the grid

## Future Improvements

1. **Remove debug console.logs** - Once stable, remove all `console.log()` calls for production
2. **Simplify frontend pattern** - Consider if `tempKeyword` state is still necessary
3. **Type safety** - Ensure TypeScript types are properly aligned across frontend/backend

## Related Architecture Notes

This fix demonstrates why returning full request/response data is valuable in API design:
- It provides debugging information
- It verifies the server processed the correct parameters
- It prevents mismatches between what the client thinks it sent and what the server actually received

This pattern is especially important in applications with complex client-side state management.
