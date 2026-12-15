---
type: C4 Component
title: Server render entry
status: stable
groma:
  id: server-render
  parent: website
  code:
    - scanner: react
      file: frontend/src/prerender/entry-server.tsx
    - scanner: typescript
      file: frontend/src/prerender/entry-server.tsx
  group: Build and prerender
  technology: React DOM server
description: Renders a route to HTML at build time
---

The build-only entry the prerender step calls: renders the app for one route with the published content and returns its markup and head. Never shipped to the browser.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/prerender/entry-server.tsx](../../../../../../frontend/src/prerender/entry-server.tsx) | [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | Renders the route | React DOM server |
| [frontend/src/prerender/entry-server.tsx](../../../../../../frontend/src/prerender/entry-server.tsx) | [frontend/src/seo/page-meta.ts](../../../../../../frontend/src/seo/page-meta.ts) | Builds page heads | function call |
