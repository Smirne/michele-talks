---
type: C4 Component
title: Content model
status: stable
groma:
  id: content-model
  parent: website
  code:
    - scanner: typescript
      file: frontend/src/content/schema.ts
    - scanner: typescript
      file: frontend/src/lib/schedule.ts
  technology: zod
description: Types and rules for talks, appearances and the profile
---

The zod schema every piece of content must satisfy (talks, appearances, resources, photos, profile) and the date logic that splits appearances into upcoming and past in the visitor's browser, so the split does not need a rebuild.
