---
type: Groma Flow
title: Publish a content change
groma:
  id: publish-a-content-change
---

Michele edits the YAML content and merges it; Vercel rebuilds the site, the build validates the content and writes every page as static HTML, and the new pages go live.

## Steps

| From | To | Action |
| --- | --- | --- |
| [Site owner](../actors/site-owner.md) | [GitHub](../externals/github.md) | Merge the content change to main |
| [GitHub](../externals/github.md) | [Vercel](../externals/vercel.md) | Start a production deploy |
| [Vercel](../externals/vercel.md) | [Build configuration](../systems/michele-talks/containers/website/components/build-config.md) | Run the build |
| [Build configuration](../systems/michele-talks/containers/website/components/build-config.md) | [Content loader](../systems/michele-talks/containers/website/components/content-loader.md) | Load the YAML content |
| [Content loader](../systems/michele-talks/containers/website/components/content-loader.md) | [Content model](../systems/michele-talks/containers/website/components/content-model.md) | Validate it, failing the build on errors |
| [Build configuration](../systems/michele-talks/containers/website/components/build-config.md) | [Prerender](../systems/michele-talks/containers/website/components/prerender.md) | Prerender after the bundle |
| [Prerender](../systems/michele-talks/containers/website/components/prerender.md) | [Server render entry](../systems/michele-talks/containers/website/components/server-render.md) | Render each route to HTML |
| [Server render entry](../systems/michele-talks/containers/website/components/server-render.md) | [App shell and routing](../systems/michele-talks/containers/website/components/app-shell.md) | Render the route's page |
