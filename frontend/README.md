# Frontend Application Engine

The frontend is an interactive Single Page Application (SPA) built using React, Vite, Tailwind CSS, and custom styling.

*For high-level project details and architecture overview, refer to the [**Root System README**](../README.md).*

---

## 🎨 User Interface & Components
* **Styling Framework:** Tailwind CSS for layout utility classes, combined with vanilla CSS branding.
* **Component Structures:** Divided into modular features (`auth`, `projects`, `tasks`).
* **Optimistic UI Updates:** State updates are performed optimistically on task state transitions (e.g. changing status), providing instant feedback and falling back if API calls fail.

---

## 🔐 Session Management & Interceptors
The application manages JWT tokens dynamically to prevent token leakage:
* **Token Storage:** Access tokens are stored solely in memory (`_accessToken` inside `services/api.js`).
* **Axios interceptors:**
  1. **Request Interceptor:** Automatically adds the active token to the `Authorization: Bearer <token>` header of every API call.
  2. **Response Interceptor:** Intercepts `401 TOKEN_EXPIRED` errors, sends an API call to `/auth/refresh` using the HTTP-only session cookie, sets the new token in memory, and retries the original request.
  3. **Failed Refresh:** If the session cookie is expired, it broadcasts an `auth-expired` event to log the user out and clean the state.

---

## 🧪 Frontend Test Manual
Refer to the [**Frontend Testing Guide**](./TESTING_README.md) for executing Vitest component tests and Cypress E2E visual tests.
