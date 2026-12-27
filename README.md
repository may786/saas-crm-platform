# Trackwell — SaaS CRM portfolio MVP

MERN/TypeScript demo containing a sales pipeline, deal creation, stage changes, deletion, and value summaries. A MongoDB collection is filtered by tenant on all reads and writes. The React workspace token is kept in memory; the API uses configured bearer keys (not user accounts).

## Local setup
Node.js 22.13+ and MongoDB (run `docker compose up -d` to start local Mongo).
```sh
npm install
export TENANT_KEYS='{"replace-with-your-own-local-key":"demo-workspace"}'
npm run dev
# second terminal
npm run web
npm test
```
Use the same chosen key to connect in the web client, at Vite's printed URL. On PowerShell set `$env:TENANT_KEYS = '{"replace-with-your-own-local-key":"demo-workspace"}'` before starting the API. Choose separate secrets per tenant for isolation; never use real customer information.

Source: React client in web/, Express API in src/server.ts, deal validation and metrics in src/deals.ts. API: GET/POST /api/deals, PATCH/DELETE /api/deals/:id. The list is capped at 1000 newest records. Unit tests cover validation and pipeline aggregation, not integration with MongoDB.

Future work: user accounts, RBAC, billing, audit history, pagination, backups, secure deployment and rate controls. AI-assisted portfolio starter, not a production SaaS.

## Continuous integration

[![CI](https://github.com/may786/saas-crm-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/may786/saas-crm-platform/actions/workflows/ci.yml)

The GitHub Actions workflow is configured for pushes, pull requests and manual runs. To reproduce the automated verification locally after satisfying the setup prerequisites:

```sh
npm install && npm test && npm run build
```

A configured workflow is not evidence that a run succeeded; check the Actions tab for the latest result. This repository is a portfolio demonstration, not a production deployment.
