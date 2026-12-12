# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Sign up with email and password | US-001, US-001-T1, US-001-T2, US-001-T3 | 1 | POST /auth/signup, api, session_tokens, users, web | backend/app/api/api.py, backend/app/auth_service.py, backend/app/errors.py, backend/app/models.py, backend/app/serializers.py +28 more | 60ba06e | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | d1eae89cae62 |
| US-002 | EPIC-001 | Sign in to my account | US-002 | 1 | POST /auth/login, api, session_tokens, users, web | backend/app/api/api.py, backend/app/auth.py, backend/app/errors.py, backend/app/serializers.py, backend/app/urls.py +6 more | a4b6264 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | d1eae89cae62 |
| US-003 | EPIC-001 | Sign out of my account | US-003 | 1 | POST /auth/logout, api, session_tokens, web | .env.example, README.md, backend/app/api/api.py, backend/app/authentication.py, backend/app/errors.py +11 more | 99122ce | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | d1eae89cae62 |
| US-004 | EPIC-001 | Signed-out visitors see only the sign-in page | US-004 | 1 | GET /auth/me, api, session_tokens, web | backend/app/api/api.py, backend/app/serializers.py, backend/app/urls.py, backend/tests/integration/test_auth.py, backend/tests/unit/test_authentication.py +7 more | 19fe5da | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | d1eae89cae62 |
| US-005 | EPIC-001 | Sessions expire and end securely | US-005 | 1 | GET /auth/me, POST /auth/logout, api, session_tokens | backend/tests/integration/test_session_lifecycle.py, backend/tests/unit/test_auth_endpoints.py, backend/tests/unit/test_session_auth.py, frontend/src/lib/api.test.ts | b7d26ce | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | d1eae89cae62 |
| US-006 | EPIC-001 | No password reset or email verification | US-006 | 1 | web | backend/tests/integration/test_us006_no_email_verification.py, frontend/src/app/sign-in/page.test.tsx, frontend/src/app/sign-up/page.test.tsx, frontend/src/blocks/auth-form.test.tsx, frontend/src/blocks/auth-form.tsx | 29ed3bb | delivered | succeeded | 0 | No tests | 0/1 tested · 0/1 passing | d1eae89cae62 |
| US-007 | EPIC-002 | See only my own shelves and books | US-007 | 2 | GET /shelves, GET /shelves/{shelf_id}/books, api, books, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-002 | Another user's shelf or book returns not found | US-008 | 2 | DELETE /books/{book_id}, DELETE /shelves/{shelf_id}, GET /shelves/{shelf_id}/books, PATCH /books/{book_id}, PATCH /shelves/{shelf_id}, api, books, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-009 | EPIC-003 | Create a shelf | US-009 | 1 | GET /shelves, POST /shelves, api, shelves, web | backend/app/api/api.py, backend/app/errors.py, backend/app/models.py, backend/app/serializers.py, backend/app/shelf_service.py +7 more | 10c377e | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | d1eae89cae62 |
| US-010 | EPIC-003 | Rename a shelf | US-010 | 2 | PATCH /shelves/{shelf_id}, api, shelves, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-011 | EPIC-003 | Delete a shelf and its books | US-011 | 1 | DELETE /shelves/{shelf_id}, api, books, db, shelves | backend/app/api/api.py, backend/app/errors.py, backend/app/models.py, backend/app/serializers.py, backend/app/shelf_service.py +7 more | 4ac1bec | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | d1eae89cae62 |
| US-012 | EPIC-004 | Add a book to a shelf | US-012 | 2 | POST /shelves/{shelf_id}/books, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-013 | EPIC-004 | Reject adding to a full shelf | US-013 | 2 | POST /shelves/{shelf_id}/books, api, books, shelves | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-014 | EPIC-004 | View a shelf's books newest-first | US-014 | 2 | GET /shelves/{shelf_id}/books, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-004 | Edit a book's title and author | US-015 | 2 | PATCH /books/{book_id}, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-004 | Toggle a book between read and not-read | US-016 | 2 | PATCH /books/{book_id}, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-017 | EPIC-004 | Delete a book | US-017 | 2 | DELETE /books/{book_id}, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-018 | EPIC-005 | Shelf capacity is a server-side setting | US-018 | 2 | api | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-019 | EPIC-005 | Responsive web app on desktop and mobile | US-019 | 2 | web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-020 | EPIC-005 | Data stored in PostgreSQL | US-020 | 2 | books, db, session_tokens, shelves, users | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-021 | EPIC-005 | Excluded features are not present | US-021 | 2 | web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
