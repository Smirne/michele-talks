---
type: C4 Component
title: Portrait
status: stable
groma:
  id: portrait
  parent: website
  code:
    - scanner: react
      file: frontend/src/components/profile-photo/ProfilePhoto.tsx
    - scanner: typescript
      file: frontend/src/components/profile-photo/ProfilePhoto.tsx
      symbol: ProfilePhoto
    - scanner: typescript
      file: frontend/src/components/profile-photo/index.ts
  group: Shared UI
description: The speaker's responsive portrait
---

Serves the portrait in the sizes and formats each layout needs.
