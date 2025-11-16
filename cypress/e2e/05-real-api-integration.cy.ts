/**
 * Real API Integration Tests - E2E without mocks
 * These tests validate the actual backend API responses against frontend expectations
 * Critical for catching API contract mismatches (as we found with geo-grid)
 */

describe('Real API Integration Tests', () => {
  const API_BASE = 'http://localhost:3001/api';
  const TEST_TENANT = 'demo-tenant';
  const TEST_KEYWORD = 'plumber werribee';

  beforeEach(() => {
    // Do not use cy.intercept - we want real API calls
    cy.visit('http://localhost:5173');
  });

  describe('Rankings API Contract', () => {
    it('should fetch rankings and display in UI', () => {
      // Navigate to rankings tab
      cy.contains('[role="button"]', 'Rankings').click();

      // Verify rankings data is displayed
      cy.get('[data-testid="rankings-container"]', { timeout: 5000 })
        .should('be.visible');
    });

    it('should have valid ranking structure from API', () => {
      // Make direct API call to verify response structure
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/rankings`,
        qs: { keyword: TEST_KEYWORD },
        failOnStatusCode: false
      }).then((response) => {
        // Should return 200 OK
        expect(response.status).to.equal(200);

        // Response should be an array
        expect(response.body).to.be.an('array');

        if (response.body.length > 0) {
          const ranking = response.body[0];

          // Check required fields exist
          expect(ranking).to.have.property('keyword');
          expect(ranking).to.have.property('rank');
          expect(ranking).to.have.property('url');

          // Check data types
          expect(ranking.keyword).to.be.a('string');
          expect(ranking.rank).to.be.a('number');
        }
      });
    });
  });

  describe('Geo-Grid API Contract', () => {
    it('should fetch geo-grid with proper lat/lng structure', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/rankings/grid`,
        qs: {
          keyword: TEST_KEYWORD,
          center_lat: -37.905,
          center_lng: 144.661,
          grid_size: 3,
          radius_km: 5
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);

        // CRITICAL: Verify grid has correct structure
        expect(response.body).to.have.property('grid');
        expect(response.body.grid).to.be.an('array');
        expect(response.body.grid.length).to.equal(9); // 3x3 grid

        response.body.grid.forEach((cell: any) => {
          // These are the fields frontend expects
          expect(cell).to.have.property('lat');
          expect(cell).to.have.property('lng');
          expect(cell).to.have.property('row');
          expect(cell).to.have.property('col');
          expect(cell).to.have.property('rank');
          expect(cell).to.have.property('targetFound');

          // Verify data types (prevents bugs like toFixed on undefined)
          expect(cell.lat).to.be.a('number');
          expect(cell.lng).to.be.a('number');
          expect(cell.row).to.be.a('number');
          expect(cell.col).to.be.a('number');
          expect(cell.targetFound).to.be.a('boolean');
        });
      });
    });

    it('should display geo-grid map after fetch', () => {
      cy.contains('[role="button"]', 'Geographic Grid').click();

      // Wait for map to load
      cy.get('[data-testid="geo-grid-map"]', { timeout: 5000 })
        .should('be.visible');

      // Verify grid cells are rendered
      cy.get('[data-testid="grid-cell"]')
        .should('have.length.greaterThan', 0);
    });
  });

  describe('Citations API Contract', () => {
    it('should fetch citations with correct structure', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/citations/audit`,
        qs: { tenantId: TEST_TENANT },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);

        expect(response.body).to.have.property('citations');
        expect(response.body.citations).to.be.an('array');

        if (response.body.citations.length > 0) {
          const citation = response.body.citations[0];

          expect(citation).to.have.property('source');
          expect(citation).to.have.property('name');
          expect(citation).to.have.property('status');
          expect(citation).to.have.property('consistencyPct');

          expect(citation.source).to.be.a('string');
          expect(citation.status).to.be.a('string');
          expect(citation.consistencyPct).to.be.a('number');
        }
      });
    });

    it('should display citations in UI', () => {
      cy.contains('[role="button"]', 'Citations').click();

      cy.get('[data-testid="citations-container"]', { timeout: 5000 })
        .should('be.visible');
    });
  });

  describe('Reviews API Contract', () => {
    it('should fetch reviews with valid structure', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/reviews`,
        qs: { tenantId: TEST_TENANT },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);

        expect(response.body).to.have.property('ratingAvg');
        expect(response.body).to.have.property('reviewCount');
        expect(response.body).to.have.property('reviews');

        expect(response.body.ratingAvg).to.be.a('number');
        expect(response.body.reviewCount).to.be.a('number');
        expect(response.body.reviews).to.be.an('array');
      });
    });
  });

  describe('Insights API Contract', () => {
    it('should fetch insights array', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/insights`,
        qs: { tenantId: TEST_TENANT },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('array');
      });
    });

    it('should accept business summary request', () => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/v1/insights/business-summary`,
        body: {
          business: { name: 'Test Business' },
          stats: {
            gridSize: 3,
            radiusKm: 5,
            totalCells: 9,
            appearances: 5,
            coveragePct: 55.6,
            bestRank: 5,
            avgRank: 12.4
          }
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('summary');
        expect(response.body.summary).to.be.a('string');
        expect(response.body.summary.length).to.be.greaterThan(0);
      });
    });

    it('should validate business summary response', () => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/v1/insights/business-summary`,
        body: {
          business: { name: 'Royal Plumbing' },
          stats: {
            gridSize: 3,
            radiusKm: 5,
            totalCells: 9,
            appearances: 8,
            coveragePct: 88.9,
            bestRank: 2,
            avgRank: 9.5
          }
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);
        const { summary } = response.body;

        // Summary should contain meaningful insights
        expect(summary).to.include('Excellent');
        expect(summary.length).to.be.greaterThan(50);
      });
    });
  });

  describe('Tasks API Contract', () => {
    it('should fetch tasks', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/tasks`,
        qs: { tenantId: TEST_TENANT },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('array');
      });
    });
  });

  describe('CRM Routes Contract', () => {
    it('should fetch CRM metrics', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/crm/dashboard/metrics`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);

        expect(response.body).to.have.property('totalProspects');
        expect(response.body).to.have.property('avgEngagementRate');
        expect(response.body).to.have.property('conversionRate');
      });
    });

    it('should fetch CRM pipeline', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/crm/pipeline`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);

        expect(response.body).to.have.property('stages');
        expect(response.body.stages).to.be.an('array');
      });
    });

    it('should fetch CRM leads', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/crm/leads`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('array');
      });
    });
  });

  describe('API Error Handling', () => {
    it('should handle missing required parameters gracefully', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/rankings/grid`,
        // Missing required parameters
        qs: {},
        failOnStatusCode: false
      }).then((response) => {
        // Should either return valid data with defaults or 400
        expect([200, 400]).to.include(response.status);
      });
    });

    it('should handle invalid tenant gracefully', () => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/v1/insights`,
        qs: { tenantId: 'invalid-tenant-that-doesnt-exist' },
        failOnStatusCode: false
      }).then((response) => {
        // Should return 200 with empty array or error
        expect([200, 404]).to.include(response.status);
      });
    });
  });

  describe('Full Integration Flow', () => {
    it('should load app and display all main sections', () => {
      // Dashboard should load
      cy.get('[data-testid="dashboard"]', { timeout: 5000 })
        .should('be.visible');

      // All tabs should be accessible
      cy.contains('[role="button"]', 'Rankings').should('exist');
      cy.contains('[role="button"]', 'Citations').should('exist');
      cy.contains('[role="button"]', 'CRM').should('exist');
    });

    it('should handle tab switching with real API data', () => {
      // Switch to rankings
      cy.contains('[role="button"]', 'Rankings').click();
      cy.get('[data-testid="rankings-container"]', { timeout: 5000 })
        .should('be.visible');

      // Switch to citations
      cy.contains('[role="button"]', 'Citations').click();
      cy.get('[data-testid="citations-container"]', { timeout: 5000 })
        .should('be.visible');

      // Switch to CRM
      cy.contains('[role="button"]', 'CRM').click();
      cy.get('[data-testid="crm-container"]', { timeout: 5000 })
        .should('be.visible');
    });
  });
});
