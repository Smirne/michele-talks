---
type: C4 Component
title: Home
status: stable
groma:
  id: home-page
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/home/HomePage.tsx
    - scanner: typescript
      file: frontend/src/features/home/HomePage.tsx
      symbol: HomePage
    - scanner: typescript
      file: frontend/src/features/home/index.ts
    - scanner: typescript
      file: frontend/src/features/home/strings.en.ts
      symbol: homeStrings
  group: Pages
description: 'First page: who Michele is and what he talks about'
---

Headline, portrait, the talks on offer, upcoming appearances and the stage record graph.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/features/home/HomePage.tsx](../../../../../../frontend/src/features/home/HomePage.tsx) | [frontend/src/features/home/stage-record/StageRecord.tsx](../../../../../../frontend/src/features/home/stage-record/StageRecord.tsx) | Shows the stage record | React |
