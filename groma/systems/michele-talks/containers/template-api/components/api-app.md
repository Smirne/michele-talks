---
type: C4 Component
title: API app
status: stable
groma:
  id: api-app
  parent: template-api
  code:
    - scanner: typescript
      file: backend/src/app.ts
      symbol: createApp
    - scanner: typescript
      file: backend/src/index.ts
    - scanner: typescript
      file: backend/src/routes/index.ts
      symbol: createRouter
    - scanner: typescript
      file: backend/src/routes/health.ts
      symbol: healthRouter
  technology: Hono, @hono/zod-openapi
description: Hono app with a health route
---

Creates the Hono app, mounts its routers (only health) and serves the OpenAPI document. Template code, not deployed.
