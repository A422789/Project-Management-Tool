# Backend REST API Engine

This service acts as the core business logic hub and REST API server for the Project Management Tool, built with Node.js, Express.js, and MongoDB.

*For high-level project details and architecture overview, refer to the [**Root System README**](../README.md).*

---

## 🔒 Hybrid Authentication & Security Architecture

To secure endpoints and data payloads, the backend implements:

1. **Hybrid Auth Guard (`src/middlewares/authMiddleware.js`):**
   * Verifies stateless JSON Web Tokens (JWT) extracted from the `Authorization: Bearer <token>` header.
   * Leverages stateful HTTP-only session cookies via `express-session` backed by `connect-mongo` for token refresh verification.

2. **Session Refresh Controller (`src/controllers/authController.js`):**
   * The `/api/auth/refresh` endpoint verifies the HTTP-only session cookie, invalidates the client's current JWT, and issues a new signed JWT, extending the session lifetime.

3. **Rate Limiting Engine (`src/middlewares/rateLimiter.js`):**
   * Implements strict IP rate limiting on login routes (maximum 5 attempts per 15 minutes) using `express-rate-limit` to block brute-force attacks.

4. **Request Validation (`src/middlewares/validationMiddleware.js`):**
   * Uses schema parsers (like Joi or custom validators) to sanitize payload objects before reaching controller scopes.

---

## 🐋 Docker Deployment Settings

The backend folder features a multi-stage production deployment configuration:

* **[Dockerfile](./Dockerfile):**
  1. **Stage 1 (Builder):** Uses `node:20-slim` to install production dependencies only (`npm install --omit=dev`), discarding compilers and test packages.
  2. **Stage 2 (Runtime):** Copies the built dependencies and source directory, exposing port `5000` to start the Node server.
* **[.dockerignore](./.dockerignore):** Prevents pushing `node_modules`, local `.env` keys, unit tests, and logs into the final image build context.

---

## 🧪 Service Integrity Verification

The backend service is fully verified by integration test suites using Jest and Supertest.

* Run integration tests inside the `backend` folder:
  ```bash
  npm run test
  ```
* *Note: Jest configurations execute tests sequentially (`--runInBand`) and terminate cleanly (`--forceExit`) to ensure zero open connections or database locks.*
