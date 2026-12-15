---
type: C4 Component
title: Not found
status: stable
groma:
  id: not-found-page
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/not-found/NotFoundPage.tsx
    - scanner: typescript
      file: frontend/src/features/not-found/NotFoundPage.tsx
      symbol: NotFoundPage
    - scanner: typescript
      file: frontend/src/features/not-found/index.ts
    - scanner: react
      file: frontend/src/components/mascot/Mascot.tsx
    - scanner: typescript
      file: frontend/src/components/mascot/Mascot.tsx
    - scanner: typescript
      file: frontend/src/components/mascot/index.ts
  group: Pages
description: The 404 page, with the WellD mascot
---

Shown for unknown addresses and hidden talks; uses the WellD mascot artwork unmodified.
