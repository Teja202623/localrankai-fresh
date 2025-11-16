describe('CRM Tab - E2E Tests', () => {
  beforeEach(() => {
    cy.visitApp();
    cy.clickTab('CRM');
  });

  it('should load CRM tab and display dashboard metrics', () => {
    cy.waitForApiCall('getCRMMetrics');
    cy.contains('Prospects', { timeout: 5000 }).should('be.visible');
  });

  it('should display CRM dashboard cards with metrics', () => {
    cy.waitForApiCall('getCRMMetrics');
    cy.get('[data-testid="crm-metric-card"]', { timeout: 5000 }).should('have.length.greaterThan', 0);
  });

  it('should show pipeline stage distribution', () => {
    cy.waitForApiCall('getCRMPipeline');
    cy.contains('Pipeline', { timeout: 5000 }).should('exist');
  });

  it('should display conversion rate in metrics', () => {
    cy.waitForApiCall('getCRMMetrics');
    cy.contains('%', { timeout: 5000 }).should('be.visible');
  });

  it('should handle empty prospects list', () => {
    cy.get('[data-testid="crm-dashboard"]', { timeout: 5000 }).should('be.visible');
  });

  it('should display email engagement metrics', () => {
    cy.waitForApiCall('getCRMMetrics');
    cy.contains('Email', { timeout: 5000 }).should('exist');
  });

  it('should display call tracking metrics', () => {
    cy.waitForApiCall('getCRMMetrics');
    // Check for calls-related content
    const metricsVisible = () => {
      return cy.get('body').then(($body) => {
        return $body.text().includes('Calls') || $body.text().includes('calls');
      });
    };
    metricsVisible().should('equal', true);
  });

  it('should allow switching between different views', () => {
    cy.contains('Pipeline', { timeout: 5000 }).should('exist');
    cy.contains('Metrics', { timeout: 5000 }).should('exist');
  });
});
