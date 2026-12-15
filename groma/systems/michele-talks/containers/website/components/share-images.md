---
type: C4 Component
title: Share images
status: stable
groma:
  id: share-images
  parent: website
  code:
    - scanner: typescript
      file: frontend/vite-plugins/og-image.ts
  group: Build and prerender
  technology: satori, resvg
description: Draws each talk's link-preview image
---

Renders a 1200x630 PNG per talk (title, speaker, portrait, in the site's look) for the prerender step; link previews show it when a talk page is shared.
