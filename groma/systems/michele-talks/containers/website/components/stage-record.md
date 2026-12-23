---
type: C4 Component
title: Stage record graph
status: stable
groma:
  id: stage-record
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/home/stage-record/StageRecord.tsx
    - scanner: typescript
      file: frontend/src/features/home/stage-record/StageRecord.tsx
      symbol: StageRecord
    - scanner: typescript
      file: frontend/src/features/home/stage-record/stage-record.ts
    - scanner: typescript
      file: frontend/src/features/home/stage-record/index.ts
  group: Pages
description: Every appearance as a dot by month
---

Draws appearances on a month-by-month strip on Home, links each dot to its talk, and names the most given talk. Italian event titles are marked as Italian for screen readers.
