---
type: C4 Component
title: Page metadata
status: stable
groma:
  id: page-metadata
  parent: website
  code:
    - scanner: typescript
      file: frontend/src/seo/page-meta.ts
    - scanner: typescript
      file: frontend/src/seo/strings.en.ts
      symbol: seoStrings
description: What each page tells search engines and link previews
---

Builds each route's title, description, canonical URL, share image and JSON-LD (Person, talks as events). The prerender step writes it into the static head.
