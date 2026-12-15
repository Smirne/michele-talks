---
type: C4 Component
title: Build configuration
status: stable
groma:
  id: build-config
  parent: website
  code:
    - scanner: typescript
      file: frontend/vite.config.ts
    - scanner: typescript
      file: frontend/vite-plugins/font-preload.ts
  group: Build and prerender
  technology: Vite
description: Wires the build plugins and preloads fonts
---

vite.config.ts sets the production address (SITE_URL) and runs the plugins in order: content, SEO files, font preloads, then prerender. The font-preload plugin adds preload links for the two faces of the first screen to the built index.html, which the prerender step copies to every page.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/vite.config.ts](../../../../../../frontend/vite.config.ts) | [frontend/vite-plugins/content.ts](../../../../../../frontend/vite-plugins/content.ts) | Loads the content | Vite plugin |
| [frontend/vite.config.ts](../../../../../../frontend/vite.config.ts) | [frontend/vite-plugins/seo.ts](../../../../../../frontend/vite-plugins/seo.ts) | Emits sitemap and robots | Vite plugin |
| [frontend/vite.config.ts](../../../../../../frontend/vite.config.ts) | [frontend/vite-plugins/prerender.ts](../../../../../../frontend/vite-plugins/prerender.ts) | Prerenders every page | Vite plugin |
