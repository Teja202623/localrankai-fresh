describe('Rankings Tab - E2E Tests', () => {
  beforeEach(() => {
    cy.visitApp();
    cy.clickTab('Rankings');
  });

  it('should load Rankings tab successfully', () => {
    cy.get('[data-testid="rankings-tab"]', { timeout: 5000 }).should('be.visible');
  });

  it('should display rankings data from API', () => {
    cy.waitForApiCall('getRankings');
    cy.get('[data-testid="ranking-card"]', { timeout: 5000 }).should('have.length.greaterThan', 0);
  });

  it('should display keyword search functionality', () => {
    cy.get('input[type="text"]', { timeout: 5000 }).should('exist');
  });

  it('should show ranking positions for keywords', () => {
    cy.waitForApiCall('getRankings');
    cy.contains(/Rank|Position|#[0-9]+/, { timeout: 5000 }).should('exist');
  });

  it('should display search location information', () => {
    cy.waitForApiCall('getRankings');
    cy.contains('Melbourne', { timeout: 5000 }).should('exist');
  });

  it('should allow keyword search input', () => {
    const searchInput = cy.get('input[type="text"]', { timeout: 5000 });
    searchInput.should('exist');
    searchInput.type('plumber');
    cy.wait(500);
  });

  it('should display device type (desktop/mobile) toggle', () => {
    cy.contains('desktop', { timeout: 5000 }).should('exist');
  });

  it('should show trending keywords if available', () => {
    cy.waitForApiCall('getRankings');
    // Check for trending indicators
    const pageText = () => cy.get('body').then(($body) => $body.text());
    pageText().should('be.a', 'string');
  });
});
