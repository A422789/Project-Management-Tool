# Project Management Tool — REST API Endpoint Manual

This manual documents the parameters, request payloads, and JSON response bodies for all endpoints on the Project Management REST API server.

---

## ⚙️ Base Configuration
* **Base API Path:** `http://localhost:5000/api`
* **Response Format:** `application/json`
* **Request Headers:**
  * `Content-Type: application/json`
  * `Authorization: Bearer <JWT_TOKEN>` (Required for all protected endpoints)

---

## 🔒 Authentication Routes (`/auth`)

### 1. Register User
Registers a new user on the platform.
* **Route:** `POST /auth/register`
* **Access:** Public
* **Payload:**
  ```json
  {
    "username": "developer_demo",
    "email": "developer_demo@example.com",
    "password": "password123"
  }
  ```
* **Responses:**
  * **`201 Created`**:
    ```json
    {
      "success": true,
      "message": "User registered successfully",
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "603dcf9e1081a94248a31a13",
        "username": "developer_demo",
        "email": "developer_demo@example.com"
      }
    }
    ```

---

### 2. Login User
Authenticates user credentials, sets up a secure session cookie, and returns a stateless JWT.
* **Route:** `POST /auth/login`
* **Access:** Public
* **Payload:**
  ```json
  {
    "email": "developer_demo@example.com",
    "password": "password123"
  }
  ```
* **Responses:**
  * **`200 OK`**:
    ```json
    {
      "success": true,
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "603dcf9e1081a94248a31a13",
        "username": "developer_demo",
        "email": "developer_demo@example.com"
      }
    }
    ```
  * **`429 Too Many Requests`**: Login rate limit exceeded (5 attempts per 15 minutes).

---

### 3. Session Refresh
Validates the HTTP-only session cookie and returns a new signed access token.
* **Route:** `POST /auth/refresh`
* **Access:** Public (Requires session cookie)
* **Responses:**
  * **`200 OK`**:
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.newtoken...",
      "user": {
        "id": "603dcf9e1081a94248a31a13",
        "username": "developer_demo",
        "email": "developer_demo@example.com"
      }
    }
    ```

---

### 4. Logout User
Clears the session cookie and invalidates the active login.
* **Route:** `POST /auth/logout`
* **Access:** Public
* **Responses:**
  * **`200 OK`**:
    ```json
    {
      "success": true,
      "message": "Logged out successfully"
    }
    ```

---

## 📁 Project Workspace Routes (`/projects`)

### 1. Create Project
Creates a new workspace and invites collaborative members.
* **Route:** `POST /projects`
* **Access:** Private
* **Payload:**
  ```json
  {
    "title": "CodeAlpha Project",
    "description": "Task 2 Workspace",
    "members": ["603dcf9e1081a94248a31a13"]
  }
  ```
* **Responses:**
  * **`201 Created`**: Returns the saved project object including owner ID.

### 2. Fetch All Projects
Gets projects that the authenticated user owns or is a member of.
* **Route:** `GET /projects`
* **Access:** Private

### 3. Delete Project
Deletes a project and cascades deletion to all child tasks and comments.
* **Route:** `DELETE /projects/:projectId`
* **Access:** Private (Owner only)

---

## 📋 Task Board Routes (`/tasks`)

### 1. Create Task
Adds a task to a project and assigns it to a member.
* **Route:** `POST /tasks`
* **Access:** Private (Project Owner only)
* **Payload:**
  ```json
  {
    "title": "Setup CI pipeline",
    "description": "Write yaml file",
    "project": "603dcf9e1081a94248a31a14",
    "assignedTo": "603dcf9e1081a94248a31a13"
  }
  ```
* **Responses:**
  * **`201 Created`**

### 2. Update Task Status
Changes task board column state (`todo`, `in_progress`, `done`).
* **Route:** `PATCH /tasks/:taskId/status`
* **Access:** Private (Project members/owner)
* **Payload:**
  ```json
  {
    "status": "in_progress"
  }
  ```

---

## 💬 Discussion Comment Routes (`/comments`)

### 1. Create Comment
Sends a comment to a task chat stream.
* **Route:** `POST /comments`
* **Access:** Private
* **Payload:**
  ```json
  {
    "text": "Workflow verified locally.",
    "task": "603dcf9e1081a94248a31a99"
  }
  ```
* **Responses:**
  * **`201 Created`**
