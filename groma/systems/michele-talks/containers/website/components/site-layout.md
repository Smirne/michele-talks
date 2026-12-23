---
type: C4 Component
title: Site layout
status: stable
groma:
  id: site-layout
  parent: website
  code:
    - scanner: react
      file: frontend/src/components/layout/SiteLayout.tsx
    - scanner: typescript
      file: frontend/src/components/layout/SiteLayout.tsx
    - scanner: react
      file: frontend/src/components/layout/MainNav.tsx
    - scanner: typescript
      file: frontend/src/components/layout/MainNav.tsx
      symbol: MainNav
    - scanner: react
      file: frontend/src/components/layout/PageHeader.tsx
    - scanner: typescript
      file: frontend/src/components/layout/PageHeader.tsx
      symbol: PageHeader
    - scanner: typescript
      file: frontend/src/components/layout/index.ts
    - scanner: typescript
      file: frontend/src/components/layout/navigation-tracker.ts
  group: Shared UI
description: Header, navigation and footer around every page
---

Frames every page: the wordmark header, the main navigation, the page header and the footer with profile links and the WellD credit.
