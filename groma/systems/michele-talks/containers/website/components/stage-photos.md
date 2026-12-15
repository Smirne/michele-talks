---
type: C4 Component
title: Stage photos
status: stable
groma:
  id: stage-photos
  parent: website
  code:
    - scanner: react
      file: frontend/src/components/stage-photo/StagePhoto.tsx
    - scanner: typescript
      file: frontend/src/components/stage-photo/StagePhoto.tsx
      symbol: StagePhoto
    - scanner: react
      file: frontend/src/components/stage-photo/PageStagePhoto.tsx
    - scanner: typescript
      file: frontend/src/components/stage-photo/PageStagePhoto.tsx
      symbol: PageStagePhoto
    - scanner: typescript
      file: frontend/src/components/stage-photo/gallery.ts
    - scanner: typescript
      file: frontend/src/components/stage-photo/photos.ts
    - scanner: typescript
      file: frontend/src/components/stage-photo/index.ts
    - scanner: typescript
      file: frontend/src/components/credit/index.ts
    - scanner: react
      file: frontend/src/components/credit/CreditLine.tsx
    - scanner: typescript
      file: frontend/src/components/credit/CreditLine.tsx
      symbol: CreditLine
  group: Shared UI
description: Photos from talks, with captions, credits and a gallery
---

Shows stage photos with their event and photographer credit, and opens them in a gallery with keyboard navigation.
