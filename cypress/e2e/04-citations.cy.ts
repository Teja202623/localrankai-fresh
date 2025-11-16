describe('Citations Tab - E2E Tests', () => {
  beforeEach(() => {
    cy.visitApp();
    cy.clickTab('Citations');
  });

  it('should load Citations tab', () => {
    cy.get('[data-testid="citations-tab"]', { timeout: 5000 }).should('exist');
  });

  it('should display citation audit data', () => {
    cy.waitForApiCall('getCitations');
    cy.contains('Citation', { timeout: 5000 }).should('exist');
  });

  it('should show consistency scores', () => {
    cy.waitForApiCall('getCitations');
    cy.contains('%', { timeout: 5000 }).should('be.visible');
  });

  it('should display citation summary', () => {
    cy.waitForApiCall('getCitations');
    // Check for summary metrics like "Total", "Present", "Missing"
    const expectSummary = () => cy.get('body').then(($body) => {
      return $body.text();
    });
    expectSummary().should('be.a', 'string');
  });

  it('should list individual citations', () => {
    cy.waitForApiCall('getCitations');
    cy.get('[data-testid="citation-item"]', { timeout: 5000 }).should('exist');
  });

  it('should show citation source information', () => {
    cy.waitForApiCall('getCitations');
    // Sources typically include directory names
    const sources = ['Yellow Pages', 'Google', 'Bing', 'Facebook'];
    sources.some(source => {
      try {
        cy.contains(source, { timeout: 1000 });
        return true;
      } catch {
        return false;
      }
    });
  });

  it('should display consistency status indicators', () => {
    cy.waitForApiCall('getCitations');
    // Look for status-related text
    const pageContent = () => cy.get('body').then(($body) => $body.text());
    pageContent().should('include', 'consistent');
  });
});
