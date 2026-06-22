// Overrides the file import system by declaring the custom command inline!
Cypress.Commands.add('login', (email, password) => {
  cy.contains('Signup / Login').click({ force: true });
  cy.get('[data-qa="login-email"]').should('be.visible').type(email);
  cy.get('[data-qa="login-password"]').type(`${password}{enter}`);
});

describe('Automation Exercise - Core E-commerce Test Suite', () => {
  const validEmail = `student${Date.now()}@test.com`, validPass = 'Pass123!', name = 'QA Student';

  beforeEach(() => {
    cy.visit('https://automationexercise.com');
  });

  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.window().then((win) => { win.sessionStorage.clear(); });
  });

  it('Test Case 1: Verify Homepage Loads', () => {
    cy.url().should('include', 'https://automationexercise.com');
    cy.title().should('include', 'Automation Exercise');
    cy.get('.logo.pull-left img').should('be.visible').and(($img) => {
      expect($img.prop('naturalWidth')).to.be.greaterThan(0);
    });
    cy.get('.shop-menu').should('be.visible');
    cy.contains('.shop-menu a', 'Signup / Login').should('be.visible').and('have.attr', 'href', '/login');
    cy.screenshot();
  });

  it('Test Case 2: Register a New User', () => {
    cy.contains('.shop-menu a', 'Signup / Login').click({ force: true });
    cy.get('[data-qa="signup-name"]').type(name);
    cy.get('[data-qa="signup-email"]').type(validEmail);
    cy.get('[data-qa="signup-button"]').click({ force: true });
    
    cy.get('#id_gender1').check();
    cy.get('[data-qa="password"]').type(validPass);
    cy.get('[data-qa="days"]').select('15');
    cy.get('[data-qa="months"]').select('May');
    cy.get('[data-qa="years"]').select('1995');
    cy.get('[data-qa="first_name"]').type('John');
    cy.get('[data-qa="last_name"]').type('Doe');
    cy.get('[data-qa="address"]').type('123 QA St');
    cy.get('[data-qa="country"]').select('United States');
    cy.get('[data-qa="state"]').type('CA');
    cy.get('[data-qa="city"]').type('LA');
    cy.get('[data-qa="zipcode"]').type('90001');
    cy.get('[data-qa="mobile_number"]').type('1234567');
    cy.get('[data-qa="create-account"]').click({ force: true });

    cy.get('[data-qa="account-created"]').should('be.visible');
    cy.get('[data-qa="continue-button"]').click({ force: true });
    cy.contains('a', `Logged in as ${name}`).should('be.visible');
    cy.contains('.shop-menu a', 'Delete Account').click({ force: true });
    cy.get('[data-qa="account-deleted"]').should('be.visible');
    cy.get('[data-qa="continue-button"]').click({ force: true });
    cy.screenshot();
  });

  it('Test Case 3: Login With Valid Credentials', () => {
    const uniqueLoginEmail = `student_auth${Date.now()}@test.com`;
    
    cy.visit('https://automationexercise.com/login');
    cy.get('[data-qa="signup-name"]').should('be.visible').type('QA Student');
    cy.get('[data-qa="signup-email"]').type(uniqueLoginEmail);
    cy.get('[data-qa="signup-button"]').click({ force: true });
    
    cy.get('[data-qa="password"]').should('be.visible').type('ValidPass123!');
    cy.get('[data-qa="first_name"]').type('John');
    cy.get('[data-qa="last_name"]').type('Doe');
    cy.get('[data-qa="address"]').type('123 St');
    cy.get('[data-qa="country"]').select('United States');
    cy.get('[data-qa="state"]').type('CA');
    cy.get('[data-qa="city"]').type('LA');
    cy.get('[data-qa="zipcode"]').type('90001');
    cy.get('[data-qa="mobile_number"]').type('123456');
    cy.get('[data-qa="create-account"]').click({ force: true });
    
    cy.get('[data-qa="continue-button"]').click({ force: true });
    cy.contains('.shop-menu a', 'Logout').click({ force: true });

    cy.login(uniqueLoginEmail, 'ValidPass123!'); 
    cy.get('.shop-menu').should('contain.text', 'Logged in as');
    cy.contains('.shop-menu a', 'Logout').click({ force: true });
    cy.screenshot();
  });

  it('Test Case 4: Login With Invalid Credentials', () => {
    cy.login('wrong@test.com', 'wrongpassword');
    cy.get('.login-form p').should('be.visible').and('contain.text', 'incorrect');
    cy.screenshot();
  });

  it('Test Case 5: Search for a Product', () => {
    cy.contains('Products').click({ force: true });
    cy.url().should('include', '/products');
    cy.get('#search_product').type('dress');
    cy.get('#submit_search').click({ force: true });
    cy.contains('Searched Products').should('be.visible');
    cy.get('.productinfo').should('contain.text', 'Dress');
    cy.screenshot();
  });

  it('Test Case 6: View Product Details', () => {
    cy.contains('Products').click({ force: true });
    cy.contains('View Product').first().click({ force: true });
    cy.get('.product-information').should('be.visible');
    cy.get('.product-information h2').should('be.visible'); 
    cy.contains('Category').should('be.visible');
    cy.contains('Availability').should('be.visible');
    cy.contains('Condition').should('be.visible');
    cy.contains('Brand').should('be.visible');
    cy.screenshot();
  });

  it('Test Case 7: Add Product to Cart', () => {
    cy.contains('Products').click({ force: true });
    cy.get('.single-products').first().find('.add-to-cart').first().click({ force: true });
    cy.get('.modal-content').should('be.visible').contains('u', 'View Cart').click({ force: true });
    cy.url().should('include', '/view_cart');
    cy.get('#cart_info_table').should('be.visible');
    cy.get('.cart_price').should('exist');
    cy.get('.cart_quantity').should('exist');
    cy.screenshot();
  });

  it('Test Case 8: Remove Product From Cart', () => {
    cy.contains('Products').click({ force: true });
    cy.get('.single-products').first().find('.add-to-cart').first().click({ force: true });
    cy.get('.modal-content').should('be.visible').contains('u', 'View Cart').click({ force: true });
    cy.get('.cart_quantity_delete').first().click({ force: true });
    cy.get('#empty_cart').should('be.visible').find('b').should('have.text', 'Cart is empty!');
    cy.screenshot();
  });

  it('Test Case 9: Submit Contact Us Form', () => {
    cy.contains('Contact us').click({ force: true });
    cy.get('[data-qa="name"]').type('John Doe');
    cy.get('[data-qa="email"]').type('john@test.com');
    cy.get('[data-qa="subject"]').type('Testing');
    cy.get('[data-qa="message"]').type('This is a Cypress test.');
    cy.on('window:confirm', () => true);
    cy.get('[data-qa="submit-button"]').click({ force: true });
    cy.contains('Success!').should('be.visible');
    cy.screenshot();
  });
});