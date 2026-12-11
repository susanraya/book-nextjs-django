# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: planning:EPIC-001

Account Access and Authentication: email/password sign-up, sign-in, sign-out for the personal bookshelf app.

Signed-out visitors see only the sign-in page. Passwords are stored hashed. Because email is out of scope, there is no email verification or password reset flow.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006

### PLAN-EPIC-002 · approved · source: planning:EPIC-002

Private Per-User Data: each signed-in person privately manages only their own shelves and books.

Another person's shelf or book is never visible and returns 'not found'.

**Related:** US-007, US-008

### PLAN-EPIC-003 · approved · source: planning:EPIC-003

Shelf Management: users create, rename and delete shelves, with unique-per-user names and a per-shelf book limit.

Shelf names are at most 100 characters and must be unique per user (duplicate rejected with 'name is taken'). Deleting a shelf also deletes its books. Each shelf holds at most MAX_BOOKS_PER_SHELF books (server-configured, default 50).

**Related:** US-009, US-010, US-011

### PLAN-EPIC-004 · approved · source: planning:EPIC-004

Book Management: add, view, edit, toggle read status, and delete books on a shelf, with shelf capacity enforcement.

A book belongs to one shelf and has a required title and author. Users add books (defaulting to not-read), view a shelf's books newest-first with title/author/read-status, edit title/author, toggle read status, and delete books. Adding to a full shelf (MAX_BOOKS_PER_SHELF, default 50) is rejected with 'shelf is full'.

**Related:** US-012, US-013, US-014, US-015, US-016, US-017

### PLAN-EPIC-005 · approved · source: planning:EPIC-005

Platform, Configuration and Scope: non-functional and scope-boundary expectations for the app.

Shelf capacity fixed at 50 via a server-side setting (not user-editable), all data stored in PostgreSQL, delivered as a responsive browser-based web app, free with no billing, and a small-scale personal app with no hard performance/availability targets. Email, notifications, payments and file uploads are out of scope.

**Related:** US-018, US-019, US-020, US-021
<!-- sdlc:auto:end narrative -->
