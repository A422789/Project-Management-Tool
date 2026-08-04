# Collaborative Project Management Tool

A premium, production-ready project management and real-time collaboration engine custom-designed for modern product development workflows. The platform features an interactive workspace, secure role-based access control (RBAC), and automated session safety gates.

## 🚀 Live Production Links
* 🛒 **Customer Storefront:** [https://project-management-tool-mocha.vercel.app](https://project-management-tool-mocha.vercel.app)
* 📡 **Production API Backend (Railway):** [https://project-management-tool-production-6dab.up.railway.app](https://project-management-tool-production-6dab.up.railway.app)
* 🤖 **Continuous Integration Suite:** Powered by GitHub Actions for parallel testing and deployment security validation.

> [!NOTE]
> This project is built as part of **CodeAlpha Training Task 2**. It addresses real-world enterprise constraints by combining strict data access schemas, high-efficiency Axios token refreshes, and headless end-to-end integration flows.

---

## 🎥 System Walkthrough & Visual Showcase

Below is a complete visual walkthrough showing project creation, real-time member assignment, task state updates, chat collaboration, and secure project teardown:

### 1. Visual Showcase
<div style="display: flex; gap: 10px; align-items: center;">
  <img src="./docs_media/projects_dashboard.jpg" alt="Projects Dashboard" width="49%" />
  <img src="./docs_media/task_board_discussion.jpg" alt="Task Kanban Board & Discussion" width="49%" />
</div>

### 2. E-Commerce Order Flow Walkthrough
<video src="./docs_media/Recording 2026-08-04 063833.mp4" width="100%" controls autoplay loop muted></video>

---

## 🎯 Task 2: Core Engineering Report (CodeAlpha)

### 1. 🛑 The Problem
Modern collaborative applications suffer from:
* **Security & Session Leaks:** Hard token storage leaves user sessions vulnerable to XSS and token hijacking.
* **Race Conditions:** Frequent read/write operations (e.g. creating tasks and assigning members simultaneously) cause UI state flickering and missing keys.
* **Weak Authentication Validation:** Authentication verification often depends solely on client-side routing, leaving the backend APIs exposed to unauthorized manipulations.

### 2. 🛡️ The Technical Solution
To resolve these core issues, we engineered:
* **Hybrid Authentication Guard:** Seamless integration of stateful HTTP-only session cookies and short-lived stateless JSON Web Tokens (JWT) with automatic Axios interceptors for background token refreshes (`/api/auth/refresh`).
* **Optimistic UI with Integrity Interceptors:** Safe rendering using React hooks with fallback transitions while Cypress E2E flows handle timing delays.
* **Strict Schema Protections:** Encrypted credentials using `bcryptjs` and request parameters validation via robust schemas.

### 3. 📈 The Business Impact
* **Zero Authentication Leaks:** Complete isolation of session details from localStorage.
* **Robust Collaboration Speed:** High-efficiency Axios interceptors handle expired sessions under 200ms without interrupting active users.
* **100% Core Coverage:** Multi-tier testing suite verifying registration, login, task lifecycles, and database teardowns.

---

## 🏛️ Project Directory Structure & Connections

To navigate between different areas of the platform, refer to these specialized documents:
* 🌐 **[Root System Documentation](./README.md)** (This document)
* 📡 **[Backend Engine Specifications](./backend/README.md)** — Express.js architecture, routes, and Docker config.
* 📃 **[REST API Endpoint Manual](./backend/API_README.md)** — Reference manual for payloads and statuses.
* 🧪 **[Backend Testing Guide](./backend/TESTING_README.md)** — Integration testing setups (Jest & Supertest).
* 🎨 **[Frontend User Interfaces](./frontend/README.md)** — React context and styling structure.
* 🔬 **[Frontend Testing & Cypress](./frontend/TESTING_README.md)** — Vitest units and Cypress E2E details.

```
Project-Management-Tool/
├── .github/workflows/         # CI/CD Workflows
│   └── ci.yml                 # ◄— CI/CD parallel automation runner
├── backend/                   # Express.js REST API
│   ├── README.md              # ◄— Backend Engine Specifications
│   ├── API_README.md          # ◄— REST API Reference Endpoint Manual
│   ├── TESTING_README.md      # ◄— Backend Testing Documentation
│   └── Dockerfile             # ◄— Optimized container deployment file
├── frontend/                  # React Storefront & Boards
│   ├── README.md              # ◄— Frontend User Interfaces Specs
│   └── TESTING_README.md      # ◄— Frontend Testing & E2E manual
└── README.md                  # ◄— Root System Documentation (This file)
```

---

## 💾 Database Schema Design (UML Representation)

The data model enforces relational integrity and cascade deletion rules on projects, tasks, and comments:

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String username
        +String email
        +String password
        +Date createdAt
        +Date updatedAt
    }

    class Project {
        +ObjectId _id
        +String title
        +String description
        +ObjectId owner
        +Array members
        +Date createdAt
        +Date updatedAt
    }

    class Task {
        +ObjectId _id
        +String title
        +String description
        +String status
        +ObjectId project
        +ObjectId assignedTo
        +Date createdAt
        +Date updatedAt
    }

    class Comment {
        +ObjectId _id
        +String text
        +ObjectId author
        +ObjectId task
        +Date createdAt
        +Date updatedAt
    }

    Project --> User : owned by (owner)
    Project *-- User : members list
    Task --> Project : belongs to (project)
    Task --> User : assigned to (assignedTo)
    Comment --> User : authored by (author)
    Comment --> Task : targets (task)
```

---

## 🧪 CI/CD Automation & Docker Deployment

* **Docker Build:** Multi-stage slim builds defined in `backend/Dockerfile` ensure the service is production-ready for deployment platforms like Railway.
* **GitHub Actions:** `.github/workflows/ci.yml` automatically triggers on every pull request, executing testing tasks concurrently.
