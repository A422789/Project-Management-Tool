# Frontend Testing & Quality Verification Guide

This guide details the testing framework, structure, and execution steps for unit and end-to-end (E2E) testing on the frontend.

*For high-level project details and architecture overview, refer to the [**Root System README**](../README.md).*

---

## 🧪 Testing Layers

```
              ┌──────────────────────────────────┐
              │           Cypress E2E            │  ◄— End-to-End browser workflows
              └────────────────┬─────────────────┘
                               │
              ┌────────────────▼─────────────────┐
              │           Vitest Unit            │  ◄— Component and Hook validation
              └──────────────────────────────────┘
```

---

## 🟢 1. Component Unit Tests (Vitest)

Unit tests verify form validation logic, loading indicators, and Axios request interceptors.

### Running Vitest
Run the following command inside the `frontend` folder:
```bash
npm run test
```

### Main Unit Suites (`frontend/tests/unit`)
* **`Forms.test.jsx`:** Verifies form rendering, input validation warnings (red border triggers), password strength indicators, and form submissions.
* **`api.test.js`:** Tests request authorization header attachment, token expiration detection, and background auto-retry interceptor logic.

---

## 🟡 2. End-to-End User Flow Tests (Cypress)

Cypress simulates real browser sessions, performing actions like logging in, creating projects, assigning tasks, commenting, and deleting records.

### Running Cypress (Visual GUI Mode)
Run the following command inside the `frontend` folder to open the Cypress Test Runner:
```bash
npx cypress open
```
*Choose **E2E Testing** -> Select your browser -> Click **`collaboration.cy.js`** to watch the test run visually.*

### Headless Mode (Command Line)
To run Cypress tests inside the terminal (ideal for CI/CD runs):
```bash
npx cypress run --spec cypress/e2e/collaboration.cy.js
```

### Tested Collaboration Flow (`cypress/e2e/collaboration.cy.js`)
1. **Phase 1:** Manager registers, logs in, creates a new project with a developer, and adds a task assigned to them.
2. **Phase 2:** Developer logs in, opens the assigned task details, and posts a comment.
3. **Phase 3:** Manager logs back in, verifies the developer's comment, and deletes the project (confirming cascade deletion).
