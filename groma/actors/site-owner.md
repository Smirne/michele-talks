---
type: C4 Actor
title: Site owner
status: stable
groma:
  id: site-owner
---

Michele, who keeps the site current: edits the talks, appearances, photos and bios as YAML in the repository and merges the change; the next deploy publishes it.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [site-owner](site-owner.md) | [github](../externals/github.md) | Pushes content changes | Git, pull requests |
| [site-owner](site-owner.md) | [frontend/vite-plugins/content.ts](../../frontend/vite-plugins/content.ts) | Edits talks, appearances and bios | YAML in frontend/content/ |
