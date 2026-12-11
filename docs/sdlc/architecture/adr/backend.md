<!-- sdlc:auto:start adr -->
# ADR-0002: Use Django 5.1 for Backend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Django 5.1
- FastAPI
- Express

## Decision Outcome

Chosen option: Django 5.1, because Approved stack. Django REST Framework (installed by the scaffold) exposes the JSON API, Django's password hashers store passwords securely, and the ORM enforces per-user ownership filters and the capacity check. A custom bearer-token authentication backend provides server-side sessions suited to the two-origin deployment.

## Consequences

Django's built-in cookie sessions are intentionally not used because the web and API live on different origins; a lightweight opaque-token table is used instead, which the team maintains rather than relying on framework session cookies.
<!-- sdlc:auto:end adr -->