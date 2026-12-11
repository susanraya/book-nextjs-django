# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Stand up email/password auth: sign-up, sign-in, sign-out, and route protection for signed-out visitors.

Capacity: 30 points · Committed: 30

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Sign up with email and password | 8 | backend-agent | — |
| ↳ US-001-T1 | Task | Implement POST /auth/signup endpoint with password hashing and validation | — | backend-agent | — |
| ↳ US-001-T2 | Task | Build sign-up page with email and password form | — | frontend-agent | — |
| ↳ US-001-T3 | Task | Wire successful sign-up to start an authenticated session | — | integration-agent | — |
| US-002 | Story | Sign in to my account | 5 | backend-agent | US-001 |
| US-003 | Story | Sign out of my account | 2 | backend-agent | US-002 |
| US-004 | Story | Signed-out visitors see only the sign-in page | 3 | frontend-agent | US-002 |
| US-005 | Story | Sessions expire and end securely | 5 | backend-agent | US-002 |
| US-006 | Story | No password reset or email verification | 1 | qa-agent | US-001 |
| US-009 | Story | Create a shelf | 3 | backend-agent | US-002 |
| US-011 | Story | Delete a shelf and its books | 3 | backend-agent | US-009 |

## Sprint 2: Sprint 2

Harden session expiry and deliver full shelf CRUD plus adding books to a shelf.

Capacity: 30 points · Committed: 28

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-007 | Story | See only my own shelves and books | 3 | backend-agent | US-009 |
| US-008 | Story | Another user's shelf or book returns not found | 3 | backend-agent | US-009, US-012 |
| US-010 | Story | Rename a shelf | 2 | backend-agent | US-009 |
| US-012 | Story | Add a book to a shelf | 3 | backend-agent | US-009 |
| US-013 | Story | Reject adding to a full shelf | 2 | backend-agent | US-012 |
| US-014 | Story | View a shelf's books newest-first | 3 | frontend-agent | US-012 |
| US-015 | Story | Edit a book's title and author | 2 | backend-agent | US-012 |
| US-016 | Story | Toggle a book between read and not-read | 1 | backend-agent | US-012 |
| US-017 | Story | Delete a book | 1 | backend-agent | US-012 |
| US-018 | Story | Shelf capacity is a server-side setting | 1 | devops-agent | US-013 |
| US-019 | Story | Responsive web app on desktop and mobile | 5 | frontend-agent | US-014 |
| US-020 | Story | Data stored in PostgreSQL | 1 | devops-agent | — |
| US-021 | Story | Excluded features are not present | 1 | qa-agent | US-001 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
