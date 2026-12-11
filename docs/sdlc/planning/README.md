# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Email and password sign-up, sign-in and sign-out for the personal bookshelf app, with signed-out visitors limited to the sign-in page. Passwords are stored hashed; no email verification or password reset is offered since email is out of scope.

Epic goal: establish account access and authentication. No epic-level points or role assigned in the plan (role=unassigned). Covers 6 stories (US-001 to US-006) ranging from critical (sign-up, sign-in, route protection for signed-out visitors) to low priority (documenting absence of email-based recovery).

**Related:** US-001, US-002, US-003, US-004, US-005, US-006

### EPIC-002 · approved · source: planning:EPIC-002

Each signed-in user privately manages only their own shelves and books; another user's shelf or book is never visible and returns 'not found'.

Epic goal: enforce private, per-user data access. No epic-level points or role assigned (role=unassigned). Covers 2 critical stories (US-007, US-008) on scoping visibility to the owner and returning not-found for other users' resources.

**Related:** US-007, US-008

### EPIC-003 · approved · source: planning:EPIC-003

Users create, rename and delete shelves; shelf names are at most 100 characters and unique per user (duplicates rejected as 'name is taken'), and deleting a shelf also deletes its books.

Epic goal: shelf management. No epic-level points or role assigned (role=unassigned). Covers 3 stories (US-009 critical, US-010 and US-011 medium) for create, rename, and delete-with-cascade of shelves. Each shelf holds at most MAX_BOOKS_PER_SHELF books (server-configured, default 50), as referenced in EPIC-005.

**Related:** US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

A book belongs to one shelf and has a required title and author; users add books (defaulting to not-read), view a shelf's books newest-first with title/author/read-status, edit title/author, toggle read status, and delete books.

Epic goal: book management. No epic-level points or role assigned (role=unassigned). Covers 6 stories (US-012 critical; US-013, US-014 high; US-015, US-016, US-017 medium). Adding to a full shelf (MAX_BOOKS_PER_SHELF, default 50) is rejected with 'shelf is full'.

**Related:** US-012, US-013, US-014, US-015, US-016, US-017

### EPIC-005 · approved · source: planning:EPIC-005

Non-functional scope: shelf capacity fixed at 50 via a non-user-editable server-side setting, all data in PostgreSQL, delivered as a responsive browser-based web app, free with no billing, small-scale with no hard performance/availability targets.

Epic goal: platform, configuration and scope. No epic-level points or role assigned (role=unassigned). Covers 4 stories (US-018 and US-020 low; US-019 medium; US-021 low) establishing server-side capacity config, responsive web delivery, PostgreSQL persistence, and exclusion of email, notifications, payments and file uploads.

**Related:** US-018, US-019, US-020, US-021

### Sprint-1 · approved · source: planning:Sprint 1

Stand up email/password auth: sign-up, sign-in, sign-out, and route protection for signed-out visitors.

Sprint 1, capacity=30 points, part of approved plan version 1. Goal text names sign-up, sign-in, sign-out and route protection for signed-out visitors, directly matching stories US-001 (sign up), US-002 (sign in), US-003 (sign out) and US-004 (signed-out visitors see only sign-in page). The plan's item list (including tasks US-001-T1, US-001-T2, US-001-T3 and stories US-005, US-006) does not state an explicit per-sprint assignment for every item, so only items the sprint goal text names are linked here.

**Related:** US-001, US-002, US-003, US-004

### Sprint-2 · approved · source: planning:Sprint 2

Harden session expiry and deliver full shelf CRUD plus adding books to a shelf.

Sprint 2, capacity=30 points, part of approved plan version 1. Goal text names session expiry (US-005), full shelf CRUD (US-009 create, US-010 rename, US-011 delete) and adding books to a shelf (US-012). The plan's item list does not state an explicit per-sprint assignment for every item (e.g. US-013 through US-021 have no stated sprint), so only items the sprint goal text names are linked here.

**Related:** US-005, US-009, US-010, US-011, US-012
<!-- sdlc:auto:end narrative -->
