<!-- sdlc:auto:start adr -->
# ADR-0001: Use Next.js 15 for Frontend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Next.js 15
- Plain React SPA
- SvelteKit

## Decision Outcome

Chosen option: Next.js 15, because Approved stack. Used as a responsive SPA that stores the opaque session token and sends it as a Bearer header, reading the API base URL from NEXT_PUBLIC_API_BASE_URL. Its routing gates all non-auth pages behind a valid session so signed-out visitors see only sign-in/sign-up.

## Consequences

Server-side rendering features are largely unused here since auth is a client-held bearer token against a separate API origin; the app runs effectively as a client-rendered SPA.
<!-- sdlc:auto:end adr -->