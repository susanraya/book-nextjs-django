# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web Frontend | Next.js 15 app (SPA) served on its own origin | Node.js 20 | Single small instance (AWS Amplify Hosting or an EC2/container), sufficient for a personal app | dev |
| API Server | Django 5.1 + DRF behind gunicorn on its own origin | Python 3.12 | Single small instance (EC2 or container), no autoscaling needed at this scale | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single-AZ db.t-class instance with encryption at rest and automated backups | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p9a04b16b5cc3.dshared.amplifyapp.local

**Backend URL:** https://9a04b16b5cc3.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_9a04b16b5cc3

**Version:** 247171114916

**Commit:** `2471711`

**Finished:** 2026-12-11
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Web_Frontend["Web Frontend<br/>Next.js 15 app (SPA) served on its own origin"]
  n_API_Server["API Server<br/>Django 5.1 + DRF behind gunicorn on its own origin"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Web_Frontend -->|"HTTPS"| n_API_Server
  n_API_Server -->|"TLS (PostgreSQL)"| n_Database
```
<!-- sdlc:auto:end topology -->
