# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /auth/login | auth_login | `backend/app/urls.py` | — |
| GET | /auth/logout | auth_logout | `backend/app/urls.py` | — |
| GET | /auth/me | auth_me | `backend/app/urls.py` | — |
| GET | /auth/signup | auth_signup | `backend/app/urls.py` | — |
| GET | /health | health | `backend/config/urls.py` | — |
| GET | /shelves | shelves | `backend/app/urls.py` | — |
| GET | /shelves/{shelf_id} | shelves_by_shelf_id | `backend/app/urls.py` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /books/{book_id}
- DELETE /shelves/{shelf_id}
- GET /shelves/{shelf_id}/books
- PATCH /books/{book_id}
- PATCH /shelves/{shelf_id}
- POST /auth/login
- POST /auth/logout
- POST /auth/signup
- POST /shelves
- POST /shelves/{shelf_id}/books

**Code only:**

- GET /auth/login
- GET /auth/logout
- GET /auth/signup
- GET /shelves/{shelf_id}
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `d1eae89`
<!-- sdlc:auto:end source -->
