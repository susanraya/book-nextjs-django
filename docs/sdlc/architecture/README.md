# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-COMP-WEB · approved · source: architecture:web

Next.js 15 SPA is the sole user-facing frontend, served on its own origin, handling sign-up/in/out and all shelf/book management screens.

Responsive browser UI for sign-up/in/out, viewing shelves and books, creating/renaming/deleting shelves, adding/editing/deleting books, and toggling read status. Stores the opaque session token and sends it as an Authorization: Bearer header on every API call. Reads the API base URL from NEXT_PUBLIC_API_BASE_URL. Routing gates all non-auth pages behind a valid session, so a signed-out visitor sees only sign-in/sign-up pages.

### ARCH-COMP-API · approved · source: architecture:api

Django 5.1 + DRF application exposes the JSON API for auth, shelves and books, owning all business rules and data validation.

Hashes passwords, validates input, enforces per-user ownership (returns 404 on another user's data), enforces unique shelf names per user, a 100-char shelf name limit, and the MAX_BOOKS_PER_SHELF capacity rule. Validates the opaque bearer token via a custom authentication backend and enforces inactivity-based session expiry.

### ARCH-COMP-DB · approved · source: architecture:db

PostgreSQL 16 provides durable relational storage for users, session tokens, shelves and books, with data-layer integrity rules.

Enforces per-user unique shelf names, foreign keys, and cascade deletion of a shelf's books at the data layer, independent of application code correctness.

### ARCH-PATH-SIGNUP · approved · source: architecture:critical_path:signup

Sign-up establishes a session: the API validates email/password, rejects duplicate emails, hashes the password, and returns an opaque session token.

A signed-out visitor submits email and password. The API validates email format and password presence, rejects an already-registered email, creates the user with a securely hashed password, issues an opaque session token, and returns it in the response body. No verification email is sent (email is out of scope).

### ARCH-PATH-ADDBOOK · approved · source: architecture:critical_path:add_book

Adding a book enforces ownership and shelf capacity before creation.

A signed-in user adds a book to one of their shelves. The API authenticates the bearer token, confirms the shelf belongs to the user (else 404), requires non-empty title and author, checks the current book count against MAX_BOOKS_PER_SHELF (default 50), and creates the book defaulting to not-read.

### ARCH-PATH-AUTHREQ · approved · source: architecture:critical_path:authenticated_request

Every protected call is authenticated via the opaque bearer token, with inactivity-based expiry refreshed on success.

Every protected call carries the opaque bearer token. The API resolves the token, rejects a missing/revoked/expired token as unauthenticated, and on success refreshes last-activity to drive inactivity expiry.

### ARCH-DATA-MODEL · approved · source: architecture:entities

Four core tables model users, their session tokens, their shelves, and the books on those shelves.

users: id, email, password_hash, created_at. session_tokens: id, user_id, token_hash, created_at, last_activity_at, revoked_at. shelves: id, user_id, name, created_at. books: id, shelf_id, title, author, is_read, created_at. Per-user unique shelf names and cascade deletion of books on shelf deletion are enforced at this layer (see ARCH-COMP-DB).

### ARCH-API-AUTH · approved · source: architecture:endpoints:auth

Four endpoints cover signup, login, logout and session check.

POST /auth/signup - create an account with email and password, then sign in; rejects malformed/missing email, missing password, and already-registered email. POST /auth/login - sign in with email and password, returns an opaque session token in the body; failure message does not reveal whether the email exists. POST /auth/logout - end the current session by revoking the bearer token server-side. GET /auth/me - return the signed-in user; used by the frontend to confirm a valid session.

### ARCH-API-SHELVES · approved · source: architecture:endpoints:shelves

CRUD endpoints for shelves, scoped to the signed-in user with name validation.

GET /shelves - list the signed-in user's shelves only. POST /shelves - create a shelf with a non-empty name up to 100 chars, unique for the user. PATCH /shelves/{shelf_id} - rename a shelf owned by the user under the same name rules. DELETE /shelves/{shelf_id} - delete a shelf owned by the user and all books it contains.

### ARCH-API-BOOKS · approved · source: architecture:endpoints:books

Endpoints to list, add, edit and delete books within a shelf, with ownership and capacity checks.

GET /shelves/{shelf_id}/books - list the shelf's books newest-first with title, author and read status; 404 if the shelf is not the user's. POST /shelves/{shelf_id}/books - add a book with required title and author (defaults to not-read); rejects a full shelf with 'shelf is full'. PATCH /books/{book_id} - edit a book's title/author (both must stay non-empty) and/or toggle is_read; 404 if not the user's book. DELETE /books/{book_id} - delete a book owned by the user.

### ARCH-DEPLOY-WEB · approved · source: architecture:deployment_node:web

Web Frontend node runs the Next.js 15 SPA on Node.js 20, on its own origin.

Deployment node: Web Frontend - Next.js 15 app (SPA) served on its own origin, Node.js 20.

**Related:** ARCH-COMP-WEB

### ARCH-DEPLOY-API · approved · source: architecture:deployment_node:api

API Server node runs Django 5.1 + DRF behind gunicorn on Python 3.12, on its own origin.

Deployment node: API Server - Django 5.1 + DRF behind gunicorn on its own origin, Python 3.12.

**Related:** ARCH-COMP-API

### ARCH-DEPLOY-DB · approved · source: architecture:deployment_node:db

Database node is a managed Amazon RDS for PostgreSQL 16 instance.

Deployment node: Database - Amazon RDS for PostgreSQL 16, PostgreSQL 16.

**Related:** ARCH-COMP-DB

### ARCH-TECH-FRONTEND · approved · source: architecture:technology:frontend

Next.js 15 is the approved frontend stack, chosen over a plain React SPA or SvelteKit.

Alternatives considered: Plain React SPA, SvelteKit. Used as a responsive SPA that stores the opaque session token and sends it as a Bearer header, reading the API base URL from NEXT_PUBLIC_API_BASE_URL. Its routing gates all non-auth pages behind a valid session so signed-out visitors see only sign-in/sign-up.

**Related:** ARCH-COMP-WEB

### ARCH-TECH-BACKEND · approved · source: architecture:technology:backend

Django 5.1 is the approved backend stack, chosen over FastAPI or Express.

Alternatives considered: FastAPI, Express. Django REST Framework exposes the JSON API, Django's password hashers store passwords securely, and the ORM enforces per-user ownership filters and the capacity check. A custom bearer-token authentication backend provides server-side sessions suited to the two-origin deployment.

**Related:** ARCH-COMP-API

### ARCH-TECH-DB · approved · source: architecture:technology:database

PostgreSQL 16 is the approved database, chosen over MySQL or SQLite.

Alternatives considered: MySQL, SQLite. Holds users, session tokens, shelves and books. A unique (user_id, name) constraint enforces per-user unique shelf names and ON DELETE CASCADE removes a deleted shelf's books at the data layer, so these rules hold even if application code has a bug.

**Related:** ARCH-COMP-DB

### ARCH-TECH-CLOUD · approved · source: architecture:technology:cloud

AWS is the approved cloud provider, chosen over Render or Fly.io.

Alternatives considered: Render, Fly.io. Runs the API and frontend on small instances and PostgreSQL on managed RDS with encryption at rest and automated backups, comfortably covering tens-to-low-thousands of users without over-provisioning.

**Related:** ARCH-DEPLOY-WEB, ARCH-DEPLOY-API, ARCH-DEPLOY-DB
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | Bookshelf Web Frontend | Next.js 15 | Responsive browser UI for sign-up/in/out, viewing shelves and books, creating/renaming/deleting shelves, adding/editing/deleting books, and toggling read status. Stores the opaque session token and sends it as a Bearer header. Reads the API base URL from NEXT_PUBLIC_API_BASE_URL. Shows only the sign-in/sign-up pages when signed out. | api |
| api | Bookshelf API | Django 5.1 | Django 5.1 + DRF application exposing JSON endpoints for authentication (token issue/revoke), shelves and books. Hashes passwords, validates input, enforces per-user ownership (404 on others' data), unique shelf names per user, 100-char name limit, and the MAX_BOOKS_PER_SHELF capacity rule. Validates the opaque bearer token and enforces inactivity-based session expiry. | db |
| db | PostgreSQL Database | PostgreSQL 16 | Durable relational storage for users, session tokens, shelves and books. Enforces per-user unique shelf names, foreign keys, and cascade deletion of a shelf's books at the data layer. | — |

```mermaid
graph TD
  c_web["Bookshelf Web Frontend"]
  c_api["Bookshelf API"]
  c_db["PostgreSQL Database"]
  c_web --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Sign up and establish a session

A signed-out visitor submits email and password. The API validates the email format and password presence, rejects an already-registered email, creates the user with a securely hashed password, issues an opaque session token, and returns it in the response body. No verification email is sent.

- **Components:** web, api, db
- **Modules:** accounts.views, accounts.serializers, accounts.models, accounts.auth
- **Key functions:** SignupView.post(request), validate_email_and_password(data), User.set_password(raw_password), issue_session_token(user)

```mermaid
sequenceDiagram
  participant U as Visitor
  participant W as Web (Next.js)
  participant A as API (Django)
  participant D as PostgreSQL
  U->>W: Submit email and password
  W->>A: POST /auth/signup
  A->>A: Validate email format and password
  A->>D: Check email not already registered
  D-->>A: Email available
  A->>D: Insert user with hashed password
  A->>D: Insert session token
  A-->>W: 201 with opaque token in body
  W->>W: Store token for Bearer header
  W-->>U: Signed in, show shelves
```

### Add a book respecting capacity and ownership

A signed-in user adds a book to one of their shelves. The API authenticates the bearer token, confirms the shelf belongs to the user (else 404), requires non-empty title and author, checks the current book count against MAX_BOOKS_PER_SHELF, and creates the book defaulting to not-read.

- **Components:** web, api, db
- **Modules:** library.views, library.serializers, library.models, library.permissions
- **Key functions:** BookCreateView.post(request, shelf_id), get_owned_shelf_or_404(user, shelf_id), validate_title_author(data), assert_shelf_not_full(shelf, max_books)

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web (Next.js)
  participant A as API (Django)
  participant D as PostgreSQL
  U->>W: Enter title and author, submit
  W->>A: POST /shelves/{id}/books with Bearer token
  A->>D: Validate token and load user
  A->>D: Load shelf owned by user
  D-->>A: Shelf found or none
  A->>A: Reject if not owned - return 404
  A->>A: Require non-empty title and author
  A->>D: Count books on shelf
  D-->>A: Current count
  A->>A: Reject if count equals MAX_BOOKS_PER_SHELF - shelf is full
  A->>D: Insert book default not-read
  A-->>W: 201 with created book
  W-->>U: Book appears newest-first
```

### Authenticated request with session validation

Every protected call carries the opaque bearer token. The API resolves the token, rejects a missing/revoked/expired token as unauthenticated, and on success refreshes last-activity to drive inactivity expiry.

- **Components:** web, api, db
- **Modules:** accounts.auth, accounts.models
- **Key functions:** BearerTokenAuthentication.authenticate(request), SessionToken.is_expired(now, lifetime), touch_last_activity(token)

```mermaid
sequenceDiagram
  participant W as Web (Next.js)
  participant A as API (Django)
  participant D as PostgreSQL
  W->>A: GET /shelves with Authorization Bearer token
  A->>D: Look up session token
  D-->>A: Token record or none
  A->>A: Reject if missing, revoked, or inactive beyond lifetime
  A->>D: Update last-activity timestamp
  A-->>W: 200 with user shelves
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web Frontend | Next.js 15 app (SPA) served on its own origin | Node.js 20 | Single small instance (AWS Amplify Hosting or an EC2/container), sufficient for a personal app | dev |
| API Server | Django 5.1 + DRF behind gunicorn on its own origin | Python 3.12 | Single small instance (EC2 or container), no autoscaling needed at this scale | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single-AZ db.t-class instance with encryption at rest and automated backups | dev |

| Source | Target | Protocol |
|---|---|---|
| Web Frontend | API Server | HTTPS |
| API Server | Database | TLS (PostgreSQL) |

```mermaid
graph LR
  n_Web_Frontend["Web Frontend<br/>Next.js 15 app (SPA) served on its own origin"]
  n_API_Server["API Server<br/>Django 5.1 + DRF behind gunicorn on its own origin"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Web_Frontend -->|"HTTPS"| n_API_Server
  n_API_Server -->|"TLS (PostgreSQL)"| n_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Next.js 15 | [ADR-0001](adr/frontend.md) |
| Backend | Django 5.1 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
