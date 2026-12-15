---
type: C4 Component
title: API configuration
status: stable
groma:
  id: api-config
  parent: template-api
  code:
    - scanner: typescript
      file: backend/src/config/env.ts
    - scanner: typescript
      file: backend/src/config/logger.ts
      symbol: logger
  technology: zod
description: Validated environment and logger
---

Reads and validates the environment with zod and sets up the logger.
