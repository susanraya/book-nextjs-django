<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Render
- Fly.io

## Decision Outcome

Chosen option: AWS, because Approved stack. Runs the API and frontend on small instances and PostgreSQL on managed RDS with encryption at rest and automated backups, comfortably covering tens-to-low-thousands of users without over-provisioning.

## Consequences

AWS has more operational surface than a single-provider PaaS, but RDS removes database operational burden and leaves room to grow.
<!-- sdlc:auto:end adr -->