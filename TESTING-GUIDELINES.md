# Testing Guidelines - When Making Changes

**Quick Reference for Developers**

This guide helps you maintain 100% test coverage whenever you modify code.

---

## 📋 Quick Checklist When Making Changes

### When you add/modify a **Backend API Endpoint**:

- [ ] Does the endpoint exist in `backend/src/routes/`?
- [ ] Is there a corresponding integration test in `backend/src/routes/__tests__/api-v1.integration.test.ts`?
- [ ] Test validates:
  - [ ] Response status code (200, 400, 404)
  - [ ] Required properties exist in response
  - [ ] Data types are correct (number, string, array, boolean)
  - [ ] Error cases handled properly

**Example Test Pattern:**
```typescript
it('should return rankings with correct structure', async () => {
  const response = await request(app)
    .get('/api/v1/rankings')
    .query({ keyword: 'test' });

  expect(response.status).toBe(200);
  expect(Array.isArray(response.body)).toBe(true);

  if (response.body.length > 0) {
    const item = response.body[0];
    expect(item).toHaveProperty('rank');
    expect(typeof item.rank).toBe('number');
  }
});
```

### When you add/modify a **Backend Service**:

- [ ] Does service exist in `backend/src/services/`?
- [ ] Is there a test file in `backend/src/services/__tests__/[name].service.test.ts`?
- [ ] Test covers:
  - [ ] All public methods
  - [ ] Success cases with valid data
  - [ ] Error cases (not found, validation failure)
  - [ ] Edge cases (empty arrays, null values)

**Example Test Pattern:**
```typescript
describe('MyService', () => {
  describe('createItem', () => {
    it('should create item with valid data', async () => {
      const mockData = { name: 'Test' };
      vi.mocked(prisma.item.create).mockResolvedValue(mockData as any);

      const result = await MyService.createItem(mockData);

      expect(result).toEqual(mockData);
    });

    it('should throw error if item already exists', async () => {
      vi.mocked(prisma.item.findFirst).mockResolvedValue(mockData as any);

      await expect(MyService.createItem(mockData))
        .rejects.toThrow('already exists');
    });
  });
});
```

### When you add/modify a **Frontend Component**:

- [ ] Does component exist in `frontend/src/components/`?
- [ ] Is there a test file in `frontend/src/components/__tests__/[name].test.tsx`?
- [ ] Test validates:
  - [ ] Component renders without crashing
  - [ ] Loads data from hooks properly
  - [ ] Props are handled correctly
  - [ ] Error states display properly

**Example Test Pattern:**
```typescript
describe('MyComponent', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    });
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MyComponent />
      </QueryClientProvider>
    );
  };

  it('should render without crashing', () => {
    expect(() => {
      renderComponent();
    }).not.toThrow();
  });

  it('should display data from hook', () => {
    const { container } = renderComponent();
    expect(container).toBeInTheDocument();
  });
});
```

### When you add/modify a **Frontend Hook**:

- [ ] Does hook exist in `frontend/src/hooks/` or `frontend/src/api/`?
- [ ] Is there a test file in the corresponding `__tests__/` directory?
- [ ] Test validates:
  - [ ] Hook returns expected data
  - [ ] Hook respects enabled/disabled flag
  - [ ] Hook handles errors gracefully
  - [ ] Hook invalidates cache when needed

**Pattern:** See `frontend/src/api/__tests__/useRankings.test.ts` and `useCitations.test.ts`

### When you add/modify a **Critical User Flow**:

- [ ] Is there an E2E test in `cypress/e2e/` that covers the flow?
- [ ] Test validates:
  - [ ] User can navigate to feature
  - [ ] Data loads from real API
  - [ ] Interactions work properly
  - [ ] Error states handled

**Mocked E2E Tests:** `cypress/e2e/01-dashboard.cy.ts` through `04-citations.cy.ts`
**Real API E2E Tests:** `cypress/e2e/05-real-api-integration.cy.ts`

---

## 🔍 Testing Structure Reference

### Directory Organization

```
backend/
├── src/
│   ├── routes/
│   │   ├── api-v1.ts          (API endpoints)
│   │   ├── crm.ts             (CRM endpoints)
│   │   └── __tests__/
│   │       ├── api-v1.integration.test.ts
│   │       └── crm.test.ts
│   ├── services/
│   │   ├── company.service.ts
│   │   ├── geoGrid.service.ts
│   │   ├── keyword.service.ts
│   │   └── __tests__/
│   │       ├── company.service.test.ts
│   │       ├── geoGrid.service.test.ts
│   │       ├── keyword.service.test.ts
│   │       ├── prospect.service.test.ts
│   │       └── rankingTracker.service.test.ts

frontend/
├── src/
│   ├── components/
│   │   ├── CRMTab.tsx
│   │   ├── GeoGridMap.tsx
│   │   ├── InsightsPanel.tsx
│   │   ├── YourRankingsCard.tsx
│   │   └── __tests__/
│   │       ├── CRMTab.test.tsx
│   │       ├── GeoGridMap.test.tsx
│   │       ├── InsightsPanel.test.tsx
│   │       ├── YourRankingsCard.test.tsx
│   │       └── Dashboard.test.tsx
│   ├── api/
│   │   ├── useRankings.ts
│   │   ├── useCitations.ts
│   │   └── __tests__/
│   │       ├── useRankings.test.ts
│   │       └── useCitations.test.ts
│   └── hooks/
│       └── useCRM.ts

cypress/
└── e2e/
    ├── 01-dashboard.cy.ts      (Mocked APIs)
    ├── 02-crm.cy.ts            (Mocked APIs)
    ├── 03-rankings.cy.ts       (Mocked APIs)
    ├── 04-citations.cy.ts      (Mocked APIs)
    └── 05-real-api-integration.cy.ts  (Real APIs - CRITICAL)
```

---

## 🚀 Running Tests

### Run All Tests
```bash
npm test --workspace=frontend
npm test --workspace=backend
npm run e2e:run --workspace=frontend
```

### Run Specific Test
```bash
# Frontend component test
npm test --workspace=frontend -- src/components/__tests__/CRMTab.test.tsx

# Backend service test
npm test --workspace=backend -- src/services/__tests__/company.service.test.ts

# E2E test
npx cypress run --spec cypress/e2e/05-real-api-integration.cy.ts
```

### Watch Mode (During Development)
```bash
npm test --workspace=frontend -- --watch
npm test --workspace=backend -- --watch
```

### Check Coverage
```bash
npm test --workspace=frontend -- --coverage
npm test --workspace=backend -- --coverage
```

---

## 🐛 Common Issues & Solutions

### Issue: Test imports component that doesn't exist
**Solution:** Check component name matches filename (case-sensitive)

### Issue: Mock not working
**Solution:** Ensure `vi.mock()` is called BEFORE component import in test file

### Issue: API integration test failing
**Solution:** Make sure backend is running on `localhost:3001`

### Issue: E2E test timeout
**Solution:** Add timeout to `cy.get()`: `cy.get('[selector]', { timeout: 5000 })`

### Issue: "Cannot read properties of undefined"
**Solution:** Add proper default values or check property exists before accessing

---

## ✅ Testing Checklist Before Committing

- [ ] Unit tests pass: `npm test --workspace=frontend`
- [ ] Backend tests pass: `npm test --workspace=backend`
- [ ] No new console warnings
- [ ] Test coverage hasn't decreased
- [ ] E2E tests pass (for critical features)
- [ ] New features have corresponding tests
- [ ] Tests follow existing patterns
- [ ] Mock data matches real API responses

---

## 📚 Key Testing Patterns

### Frontend Component Test Pattern
```typescript
vi.mock('../../hooks/useSomething', () => ({
  useSomething: () => ({
    data: mockData,
    isLoading: false,
    error: null
  })
}));

describe('MyComponent', () => {
  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MyComponent />
      </QueryClientProvider>
    );
  };

  it('should render', () => {
    const { container } = renderComponent();
    expect(container).toBeInTheDocument();
  });
});
```

### Backend Service Test Pattern
```typescript
vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    model: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('MyService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle operation', async () => {
    vi.mocked(prisma.model.findUnique).mockResolvedValue(mockData as any);
    const result = await MyService.getById('1');
    expect(result).toEqual(mockData);
  });
});
```

### API Integration Test Pattern
```typescript
it('should return correct structure', async () => {
  const response = await request(app)
    .get('/api/v1/endpoint')
    .query({ param: 'value' });

  expect(response.status).toBe(200);
  expect(response.body).toHaveProperty('requiredField');
  expect(typeof response.body.requiredField).toBe('string');
});
```

### E2E Real API Test Pattern
```typescript
it('should fetch from real API and display', () => {
  cy.request({
    method: 'GET',
    url: 'http://localhost:3001/api/v1/endpoint',
    qs: { param: 'value' },
    failOnStatusCode: false
  }).then((response) => {
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('requiredField');
  });
});
```

---

## 📖 Documentation Reference

| Document | Purpose | When to Read |
|----------|---------|--------------|
| **TESTING.md** | Complete testing guide | First time setup |
| **TEST-COVERAGE-100-PERCENT.md** | 100% coverage achievement | Understand coverage status |
| **TEST-COVERAGE-ANALYSIS.md** | Gap analysis (older) | See what was missing |
| **TEST-SUITE-COMPLETION.md** | Migration notes (older) | Historical context |
| **TESTING-GUIDELINES.md** (this file) | Quick reference for changes | When modifying code |

---

## 🎯 Testing Best Practices

### DO ✅
- ✅ Write tests for new features BEFORE committing
- ✅ Test both success AND error cases
- ✅ Use meaningful test descriptions
- ✅ Mock external dependencies (APIs, databases)
- ✅ Validate data types, not just presence
- ✅ Keep mocks close to real data structures
- ✅ Test user-facing behavior, not implementation

### DON'T ❌
- ❌ Skip tests for "simple" changes
- ❌ Mock too much (defeats purpose of tests)
- ❌ Test implementation details only
- ❌ Leave console.error() in tests
- ❌ Use generic test descriptions
- ❌ Copy-paste tests without understanding them
- ❌ Commit broken tests

---

## 🔗 Key Files to Know

### API Endpoint Definition
`backend/src/routes/api-v1.ts` - All `/api/v1/*` endpoints

### API Tests
`backend/src/routes/__tests__/api-v1.integration.test.ts` - Integration tests

### Service Implementations
`backend/src/services/` - All business logic

### Service Tests
`backend/src/services/__tests__/` - Service unit tests

### Component Implementations
`frontend/src/components/` - React components

### Component Tests
`frontend/src/components/__tests__/` - Component unit tests

### E2E Tests (Mocked)
`cypress/e2e/01-04-*.cy.ts` - User workflows with mocked APIs

### E2E Tests (Real API)
`cypress/e2e/05-real-api-integration.cy.ts` - Critical for catching bugs!

---

## ⚠️ Critical Testing Rules

### Rule 1: API Contract Validation
**Every API endpoint MUST have:**
- Status code validation
- Required properties validation
- Data type validation
- Error case handling

This prevents bugs like geo-grid lat/lng being missing.

### Rule 2: Real API E2E Tests
**Critical user flows MUST have:**
- At least one real API E2E test (no mocks)
- Validates actual response structure
- Catches production issues

This prevents bugs like business-summary endpoint missing.

### Rule 3: Mock Alignment
**Mocks MUST:**
- Match real API response structure
- Match real data types
- Include all required properties
- Have test assertions for mocked behavior

This prevents false positives in mocked tests.

---

## 🎓 Learning Resources

### For Backend Testing
- See `backend/src/services/__tests__/company.service.test.ts` for service pattern
- See `backend/src/routes/__tests__/api-v1.integration.test.ts` for API pattern

### For Frontend Testing
- See `frontend/src/components/__tests__/CRMTab.test.tsx` for component pattern
- See `frontend/src/api/__tests__/useRankings.test.ts` for hook pattern

### For E2E Testing
- See `cypress/e2e/01-dashboard.cy.ts` for mocked E2E pattern
- See `cypress/e2e/05-real-api-integration.cy.ts` for real API pattern

---

## 📞 Questions?

If unsure about testing approach:
1. Check similar existing tests
2. Reference TESTING.md for detailed guide
3. Review TEST-COVERAGE-100-PERCENT.md for coverage map

**Remember:** Tests are the safety net. Invest time in writing good tests = sleep better at night!

---

**Last Updated:** 2025-11-17
**Coverage Status:** 100%
**Test Count:** 122+
