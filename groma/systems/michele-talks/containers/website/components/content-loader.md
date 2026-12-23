---
type: C4 Component
title: Content loader
status: stable
groma:
  id: content-loader
  parent: website
  code:
    - scanner: typescript
      file: frontend/vite-plugins/content.ts
  group: Build and prerender
  technology: Vite plugin, YAML, zod
description: Loads and validates the YAML content
---

Reads the YAML files in frontend/content/ (profile, talks, appearances, photos) and the media they point to, validates them against the content model, and exposes the result to the app as the virtual:content module. It also reads image sizes and picks the small card thumbnails. A content error fails the build with the file and field named.

The YAML itself is not source code, so Groma's scanners do not map it: this component is where it enters the system.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/vite-plugins/content.ts](../../../../../../frontend/vite-plugins/content.ts) | [frontend/src/content/schema.ts](../../../../../../frontend/src/content/schema.ts) | Validates content | zod |
