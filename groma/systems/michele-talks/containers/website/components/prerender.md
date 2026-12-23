---
type: C4 Component
title: Prerender
status: stable
groma:
  id: prerender
  parent: website
  code:
    - scanner: typescript
      file: frontend/vite-plugins/prerender.ts
  group: Build and prerender
  technology: Vite plugin, Node
description: Writes one static HTML page per route
---

After the bundle is built, renders every route through the server-render entry and writes its HTML (markup plus head: title, description, canonical link, Open Graph tags, JSON-LD) into the output, plus each talk's share image, so crawlers and link previewers see full pages without JavaScript. Vercel serves them at clean URLs.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/vite-plugins/prerender.ts](../../../../../../frontend/vite-plugins/prerender.ts) | [frontend/src/prerender/entry-server.tsx](../../../../../../frontend/src/prerender/entry-server.tsx) | Renders each route | Vite SSR build |
| [frontend/vite-plugins/prerender.ts](../../../../../../frontend/vite-plugins/prerender.ts) | [frontend/vite-plugins/og-image.ts](../../../../../../frontend/vite-plugins/og-image.ts) | Draws talk share images | function call |
| [frontend/vite-plugins/prerender.ts](../../../../../../frontend/vite-plugins/prerender.ts) | [frontend/vite-plugins/content.ts](../../../../../../frontend/vite-plugins/content.ts) | Reads published talks | function call |
