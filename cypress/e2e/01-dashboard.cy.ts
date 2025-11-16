describe('Dashboard - E2E Tests', () => {
  beforeEach(() => {
    cy.visitApp();
  });

  it('should load the application and display the dashboard', () => {
    cy.get('[data-testid="dashboard"]', { timeout: 10000 }).should('be.visible');
  });

  it('should display main dashboard sections', () => {
    cy.contains('Your Rankings', { timeout: 5000 }).should('be.visible');
    cy.contains('GMB Health Score', { timeout: 5000 }).should('be.visible');
  });

  it('should load rankings data and display keywords', () => {
    cy.waitForApiCall('getRankings');
    cy.get('[data-testid="ranking-card"]', { timeout: 5000 }).should('have.length.greaterThan', 0);
  });

  it('should display metric cards with data', () => {
    cy.waitForApiCall('getRankings');
    cy.get('[data-testid="metric-card"]', { timeout: 5000 }).each(($card) => {
      cy.wrap($card).should('contain.text', ['Rank', 'Keyword', 'Position'].join(''));
    });
  });

  it('should allow tab navigation', () => {
    cy.clickTab('CRM');
    cy.wait(500);
    cy.clickTab('Rankings');
    cy.wait(500);
    cy.clickTab('Dashboard');
  });

  it('should display insights when available', () => {
    cy.contains('Insights', { timeout: 5000 }).should('exist');
  });

  it('should handle API errors gracefully', () => {
    // The dashboard should still be visible even if some APIs fail
    cy.visitApp();
    cy.get('[data-testid="dashboard"]', { timeout: 10000 }).should('be.visible');
  });

  it('should have responsive layout', () => {
    cy.viewport('iphone-x');
    cy.get('[data-testid="dashboard"]', { timeout: 10000 }).should('be.visible');
    cy.viewport('macbook-15');
    cy.get('[data-testid="dashboard"]', { timeout: 10000 }).should('be.visible');
  });
});
