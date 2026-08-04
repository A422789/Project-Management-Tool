describe('E2E Project Collaboration Journey', () => {
  const uniqueId = Date.now().toString().slice(-4);
  
  const manager = {
    username: `ti_u_${uniqueId}_m`,
    email: `ti_u_${uniqueId}_m@example.com`,
    password: 'managerpassword123',
  };

  const developer = {
    username: `ti_u_${uniqueId}_d`,
    email: `ti_u_${uniqueId}_d@example.com`,
    password: 'developerpassword123',
  };

  const projectTitle = `ti_p_${uniqueId}`;
  const taskTitle = `ti_t_${uniqueId}`;

  before(() => {
    // Register both users via API (register is NOT rate-limited)
    cy.request('POST', 'http://localhost:5000/auth/register', {
      username: manager.username,
      email: manager.email,
      password: manager.password,
    });

    cy.request('POST', 'http://localhost:5000/auth/register', {
      username: developer.username,
      email: developer.email,
      password: developer.password,
    });
  });

  it('Full collaboration journey: create, collaborate, and cleanup', () => {
    // ================================================================
    // PHASE 1: Manager logs in, creates project and task
    // ================================================================
    cy.intercept('POST', '**/projects').as('createProject');
    cy.intercept('POST', '**/tasks').as('createTask');

    cy.visit('/login');
    cy.get('input[name="email"]').type(manager.email);
    cy.get('input[name="password"]').type(manager.password);
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/projects');

    // Create a Project and add Developer as member
    cy.contains('button', /New Project/i).click();
    cy.get('input[name="title"]').type(projectTitle);
    cy.get('textarea[name="description"]').type('Main collaboration space');
    
    // Select developer from members dropdown
    cy.get('button').contains(/select members/i).click();
    cy.contains(developer.username).click();
    cy.contains('span', developer.username).should('be.visible');
    cy.get('body').click(0, 0);
    
    cy.get('button[type="submit"]').click();
    cy.wait('@createProject').its('response.statusCode').should('eq', 201);
    
    cy.contains(projectTitle).should('be.visible').click();

    // Create a Task and Assign to Developer
    cy.contains('button', /New Task/i).click();
    cy.get('input[name="title"]').type(taskTitle);
    cy.get('textarea[name="description"]').type('Implement feature X');
    
    cy.contains('button', 'Assign to...').click();
    cy.contains('button', developer.username).click();
    cy.contains('button', developer.username).should('be.visible');
    
    cy.get('button[type="submit"]').click();
    cy.wait('@createTask').its('response.statusCode').should('eq', 201);
    
    cy.contains(taskTitle).should('be.visible');

    // Manager logs out
    cy.contains('button', /Logout/i).click();
    cy.url().should('include', '/login');

    // ================================================================
    // PHASE 2: Developer logs in, views task and adds a comment
    // ================================================================
    cy.intercept('GET', '**/tasks').as('getTasks');

    cy.get('input[name="email"]').type(developer.email);
    cy.get('input[name="password"]').type(developer.password);
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/projects');

    cy.contains(projectTitle).click();
    cy.wait('@getTasks');
    cy.contains(taskTitle, { timeout: 10000 }).should('be.visible');

    // Open Discussion ChatBox via the comment icon
    cy.contains(taskTitle)
      .parents('.group')
      .find('button[title="Discussion"]')
      .click();

    // Submit comment
    cy.get('input[placeholder="Write a comment..."]').type('E2E task completed successfully.');
    cy.contains('button', 'Send').click();
    cy.contains('E2E task completed successfully.').should('be.visible');

    // Developer logs out
    cy.contains('button', /Logout/i).click();
    cy.url().should('include', '/login');

    // ================================================================
    // PHASE 3: Manager logs back in, verifies comment and deletes project
    // ================================================================
    cy.intercept('GET', '**/tasks').as('getTasksAgain');

    cy.get('input[name="email"]').type(manager.email);
    cy.get('input[name="password"]').type(manager.password);
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/projects');

    // Go to project and check comment
    cy.contains(projectTitle).click();
    cy.wait('@getTasksAgain');
    cy.contains(taskTitle, { timeout: 10000 })
      .parents('.group')
      .find('button[title="Discussion"]')
      .click();
    cy.contains('E2E task completed successfully.').should('be.visible');
    
    // Go back to projects dashboard
    cy.contains('a', 'Projects').click();

    // Delete Project with two-step confirmation
    cy.intercept('DELETE', '**/projects/*').as('deleteProject');
    
    cy.contains('h3', projectTitle)
      .parents('.group')
      .within(() => {
        // Find and click the delete button (trash icon)
        cy.get('button').last().click({ force: true });
        // Click confirm button
        cy.contains('button', 'Confirm').click({ force: true });
      });
      
    cy.wait('@deleteProject');
    cy.contains(projectTitle).should('not.exist');
  });
});
