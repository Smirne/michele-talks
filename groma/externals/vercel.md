---
type: C4 System
title: Vercel
status: stable
groma:
  id: vercel
  technology: Static hosting, Vercel Analytics
---

Builds the site on every push to main, serves the prerendered pages at giacobazzi.dev (redirecting the old michele-talks.vercel.app address), and collects anonymous page-view analytics.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [vercel](vercel.md) | [frontend/vite.config.ts](../../frontend/vite.config.ts) | Builds the site | pnpm build |
