# Backend Integration Testing Guide

This guide describes the testing procedures, frameworks, and verification methods implemented for the backend integration suite.

*For high-level project details and architecture overview, refer to the [**Root System README**](../README.md).*

---

## 🧪 Testing Strategy & Runner Architecture

The backend integration suite uses **Jest** and **Supertest** to test routes, middlewares, database connections, and authentication access controls.

```
                  ┌──────────────────────────────────┐
                  │      Jest Test Runner VM         │
                  └─────────────────┬────────────────┘
                                    │
                        [ Supertest HTTP Agent ]
                                    │
                  ┌─────────────────▼────────────────┐
                  │      Express.js Backend API      │
                  └─────────────────┬────────────────┘
                                    │
                               [ Mongoose ]
                                    │
                  ┌─────────────────▼────────────────┐
                  │    MongoDB Atlas Test database   │
                  └──────────────────────────────────┘
```

---

## 🏃 Running Backend Tests

Run all integration tests sequentially inside the `backend` folder:
```bash
npm run test
```

### Critical Execution Flags
To maintain clean database operations and prevent hanging sockets, Jest is executed with the following flags in `package.json`:
* `--runInBand`: Runs tests in a single thread sequentially to avoid database race conditions and duplicate key errors.
* `--forceExit`: Forces Jest to exit cleanly by shutting down the database connections and closing HTTP listeners.
* `--testTimeout=30000`: Allows up to 30 seconds for external database queries to complete.

---

## 📂 Test Suites Overview (`backend/tests/integration`)

1. **`auth.test.js`:**
   * Verifies user registration, bcrypt password hashing, and user duplication guards.
   * Verifies login mechanics, correct token returns, session cookie attachment, and logout token invalidation.

2. **`projects.test.js`:**
   * Validates project creation, retrieval list authorization, and deletion rules.
   * Confirms cascade deletion policies (deleting a project deletes all associated tasks and comments).

3. **`tasks.test.js`:**
   * Validates task creation, column status updates (`todo`, `in_progress`, `done`), and validation rules.

4. **`comments.test.js`:**
   * Verifies task comments posting and message streams.
