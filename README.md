# Project Management Tool — Database Schema

## Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String   username
        String   email
        String   password
        Date     createdAt
        Date     updatedAt
    }

    PROJECT {
        ObjectId _id      PK
        String   title
        String   description
        ObjectId owner    FK
        ObjectId members  FK
        Date     createdAt
        Date     updatedAt
    }

    TASK {
        ObjectId _id        PK
        String   title
        String   description
        String   status
        ObjectId project    FK
        ObjectId assignedTo FK
        Date     createdAt
        Date     updatedAt
    }

    COMMENT {
        ObjectId _id       PK
        String   text
        ObjectId author    FK
        ObjectId task      FK
        Date     createdAt
        Date     updatedAt
    }

    USER ||--o{ PROJECT  : "owns"
    USER }o--o{ PROJECT  : "member of"
    USER ||--o{ TASK     : "assigned to"
    USER ||--o{ COMMENT  : "authors"
    PROJECT ||--o{ TASK  : "contains"
    TASK    ||--o{ COMMENT : "has"
```

---

## Collections Overview

| Collection | Description |
|------------|-------------|
| `users` | Registered users of the platform |
| `projects` | Projects owned and shared between users |
| `tasks` | Tasks belonging to a project |
| `comments` | Comments on a task |

---

## Access Control Summary

| Action | Who |
|--------|-----|
| Create project | Any logged-in user |
| Read project | Owner or member |
| Update / Delete project | Owner only |
| Create task | Project owner only |
| Read task | Owner or member |
| Update / Delete task | Project owner only |
| Update task status | Owner or member |
| Get comments | Owner or member |
| Create comment | Owner or member |
| Edit / Delete comment | Comment author only |
