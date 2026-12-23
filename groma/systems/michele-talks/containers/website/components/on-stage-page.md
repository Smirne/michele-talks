---
type: C4 Component
title: On stage
status: stable
groma:
  id: on-stage-page
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/history/HistoryPage.tsx
    - scanner: typescript
      file: frontend/src/features/history/HistoryPage.tsx
    - scanner: typescript
      file: frontend/src/features/history/index.ts
    - scanner: typescript
      file: frontend/src/features/history/strings.en.ts
      symbol: historyStrings
  group: Pages
description: Every appearance, upcoming first, then past
---

The full timeline of appearances with event cards, session titles, co-hosts, slides and videos. Named History until November 2026.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/features/history/HistoryPage.tsx](../../../../../../frontend/src/features/history/HistoryPage.tsx) | [frontend/src/components/content/AppearanceRow.tsx](../../../../../../frontend/src/components/content/AppearanceRow.tsx) | Lists appearances | React |
