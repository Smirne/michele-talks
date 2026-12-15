---
type: C4 System
title: GitHub
status: stable
groma:
  id: github
  technology: Git, GitHub Actions
---

Hosts the repository (Smirne/michele-talks) and runs the quality gates on every pull request; a merge to main is what triggers a Vercel deploy.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [github](github.md) | [vercel](vercel.md) | Triggers a deploy | Merge to main |
