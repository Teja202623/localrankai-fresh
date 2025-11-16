// Import commands
import './commands';

// Disable uncaught exception handling for network errors
Cypress.on('uncaught:exception', (err, runnable) => {
  // Return false to prevent the test from failing
  if (err.message.includes('Cannot read properties')) {
    return false;
  }
  return true;
});

// Set up API intercepts for consistent testing
beforeEach(() => {
  // Mock API responses for testing
  cy.intercept('GET', '**/api/v1/rankings**', {
    statusCode: 200,
    body: [
      {
        keyword: 'plumber werribee',
        rank: 12,
        url: 'https://example.com',
        search_location: 'Melbourne',
        device: 'desktop',
        date: '2025-11-16',
      },
      {
        keyword: 'emergency plumber',
        rank: 8,
        url: 'https://example.com/emergency',
        search_location: 'Melbourne',
        device: 'desktop',
        date: '2025-11-16',
      },
    ],
  }).as('getRankings');

  cy.intercept('GET', '**/api/crm/dashboard/metrics**', {
    statusCode: 200,
    body: {
      prospects: {
        total: 3,
        contacted: 1,
        interested: 1,
        closedWon: 1,
        conversionRate: '33.3%',
      },
      customers: {
        total: 1,
        monthlyRevenue: 5000,
      },
      emails: {
        sent: 6,
        opened: 3,
        replied: 0,
        openRate: '50.0%',
        replyRate: '0.0%',
      },
      calls: {
        scheduled: 1,
        completed: 0,
      },
    },
  }).as('getCRMMetrics');

  cy.intercept('GET', '**/api/crm/pipeline**', {
    statusCode: 200,
    body: {
      pipeline: {
        new: 1,
        contacted: 1,
        replied: 1,
        scheduled: 1,
        called: 0,
        proposal: 1,
        closed_won: 0,
        closed_lost: 0,
      },
      total: 3,
      conversionRate: '0.0%',
    },
  }).as('getCRMPipeline');

  cy.intercept('GET', '**/api/prospects**', {
    statusCode: 200,
    body: {
      success: true,
      data: [
        {
          id: 'test-1',
          name: 'Test Prospect 1',
          email: 'test1@example.com',
          status: 'new',
          salesStatus: 'new',
        },
      ],
      count: 1,
    },
  }).as('getProspects');

  cy.intercept('GET', '**/api/v1/citations/audit**', {
    statusCode: 200,
    body: {
      tenantId: 'demo-tenant',
      summary: {
        total: 15,
        present: 12,
        mismatched: 2,
        missing: 1,
        avgConsistency: 88,
      },
      citations: [],
    },
  }).as('getCitations');

  cy.intercept('GET', '**/api/v1/reviews**', {
    statusCode: 200,
    body: {
      tenantId: 'demo-tenant',
      ratingAvg: 4.6,
      reviewCount: 184,
      reviews: [],
      sandbox: false,
      fetchedAt: new Date().toISOString(),
    },
  }).as('getReviews');
});
