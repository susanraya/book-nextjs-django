<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. Holds users, session tokens, shelves and books. A unique (user_id, name) constraint enforces per-user unique shelf names and ON DELETE CASCADE removes a deleted shelf's books at the data layer, so these rules hold even if application code has a bug.

## Consequences

A relational database is more than a tiny app strictly needs, but it directly expresses the ownership and uniqueness rules and persists durably on RDS.
<!-- sdlc:auto:end adr -->