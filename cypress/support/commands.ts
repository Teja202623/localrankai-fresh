// Custom commands for Cypress tests

Cypress.Commands.add('visitApp', () => {
  cy.visit('http://localhost:5173');
});

Cypress.Commands.add('waitForApiCall', (alias: string, timeout: number = 5000) => {
  cy.wait(`@${alias}`, { timeout });
});

Cypress.Commands.add('clickTab', (tabName: string) => {
  cy.contains('button', tabName, { timeout: 5000 }).click();
  cy.wait(500); // Wait for tab to render
});

Cypress.Commands.add('checkElementExists', (selector: string) => {
  cy.get(selector, { timeout: 5000 }).should('exist');
});

Cypress.Commands.add('checkTextContent', (text: string) => {
  cy.contains(text, { timeout: 5000 }).should('be.visible');
});

declare global {
  namespace Cypress {
    interface Chainable {
      visitApp(): Chainable<void>;
      waitForApiCall(alias: string, timeout?: number): Chainable<void>;
      clickTab(tabName: string): Chainable<void>;
      checkElementExists(selector: string): Chainable<void>;
      checkTextContent(text: string): Chainable<void>;
    }
  }
}

export {};
