---
type: C4 Container
title: Website
status: stable
groma:
  id: website
  parent: michele-talks
  technology: React 19, TypeScript, Vite, TanStack Router
description: Static, prerendered single-page app
---

The product. At build time Vite bundles the React app, loads and validates the content, and writes one HTML page per route with its own head, share image and structured data. In the browser the same app takes over the prerendered markup and handles navigation client-side.

Its parts split into the build pipeline (Node, build time only), the pages, shared UI, and the app shell with the content model and strings they rely on.
