---
type: C4 Component
title: Sitemap and robots
status: stable
groma:
  id: sitemap-and-robots
  parent: website
  code:
    - scanner: typescript
      file: frontend/vite-plugins/seo.ts
  group: Build and prerender
  technology: Vite plugin
description: Writes robots.txt and the sitemap
---

Fills the site address into index.html and emits robots.txt and sitemap.xml with every static page and every published talk, dated by the commit being built.
