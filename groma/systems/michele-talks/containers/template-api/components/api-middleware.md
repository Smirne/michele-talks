---
type: C4 Component
title: API middleware
status: stable
groma:
  id: api-middleware
  parent: template-api
  code:
    - scanner: typescript
      file: backend/src/middleware/error-handler.ts
      symbol: errorHandler
    - scanner: typescript
      file: backend/src/middleware/logger.ts
      symbol: requestLogger
    - scanner: typescript
      file: backend/src/lib/errors.ts
  technology: Hono middleware
description: Request logging and the error shape
---

Logs each request and turns errors into the standard JSON error responses.
