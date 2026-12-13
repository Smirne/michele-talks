# Michele Talks

The personal speaker website of Michele Giacobazzi: profile, available talks, every appearance on
stage, a talks graph, and the way to get in touch. Live at https://michele-talks.vercel.app.

**A static site with no runtime backend.** Content lives as typed YAML in `frontend/content/`,
validated at build time and prerendered to one HTML page per route. There is no contact form,
no CMS and no database: visitors write by email (a `mailto:` link) or book a call.

The repository is a TypeScript monorepo from a template: the **React + TypeScript + Vite**
frontend is the product. `backend/` is the template's **Hono** service, kept building and tested
so the template can be upgraded, but it holds no product features and is never deployed
(specs/001-site-foundation).

> **Rigor tier: `mvp`, by choice.** This is a static site: no backend, no forms, no accounts and
> no stored visitor data. The `production` tier adds a retro plan, an LM-judge eval and blocking
> coverage to every feature. It was trialled on the largest feature in December 2026 and judged
> not worth it here ([the verdict](docs/rigor-trial-2026-12/verdict.md)).
>
> What CI enforces today, as required checks on every pull request to `main`: secret scan, linear
> history, Conventional Commits, and, for each service, lint, typecheck, unit tests, a production
> dependency audit (high and above) and Semgrep SAST. Coverage and the mutation score are measured
> and reported but do not block. The Playwright e2e suite (`mise run frontend:e2e`) and the
> production build (`mise run build`) run locally, not in CI. Vercel builds the site on each deploy.

## Quickstart

```bash
mise install        # install pinned tools (node, pnpm)
mise run install    # install backend + frontend dependencies
mise run frontend:dev   # the site, with hot reload
```

`mise run dev` also starts the unused backend; you don't need it to work on the site.

## Layout

| Path | What |
|---|---|
| `frontend/` | The site: React + TypeScript + Vite, prerendered |
| `frontend/content/` | The content: profile, talks, appearances (YAML) and media |
| `backend/` | Template scaffolding (Hono). Not part of the product, not deployed |
| `specs/` | Spec-driven workflow artifacts (see `specs/README.md`) |
| `mise.toml` | Root tool pins + aggregate tasks |
| `.forge/manifest.json` | WellForge generation manifest (upgrade contract) |

## Commands

| Command | What it does |
|---|---|
| `mise run install` | Install all dependencies |
| `mise run dev` | Run backend + frontend |
| `mise run build` | Build all services |
| `mise run test` | Test all services |
| `mise run lint` | Lint all services |

Run a single service's task with the service prefix, e.g. `mise run backend:test`.


## Documentation

See [AGENTS.md](./AGENTS.md) for the full stack reference, conventions, and the
spec-driven development workflow.

## Connections

| Tool | Status | Verified by |
|---|---|---|
| GitHub repo (`Smirne/michele-talks`, public, default `main`) | connected | `gh repo view Smirne/michele-talks --json name,visibility,defaultBranchRef` |
| Merge strategy (squash + rebase only, linear history) | connected | `gh api repos/Smirne/michele-talks --jq '{merge: .allow_merge_commit}'` → `false` |
| Branch protection on `main` (PRs, 5 required checks, linear history, no force push, 0 approvals: solo maintainer) | connected | `gh api repos/Smirne/michele-talks/branches/main/protection` |
| CI quality gates (rigor `mvp`) | connected | first runs green on `main` |
| CI secrets / variables | none needed yet | `gh secret list` (empty) |
| MCP servers (playwright, context-hub) | connected (plugin-provided, no project `.mcp.json`) | `/mcp` in a session |
| Environments | connected (no DB; public `VITE_*` defaults in `mise.toml`) | `mise env \| grep VITE_` |
| Architecture map (groma.md 0.6.6) | connected: first scan, not yet curated | `npx -y --package=groma.md@0.6.6 --package=groma.md-darwin-arm64@0.6.6 groma view --plain` |

Local setup per clone: `git config merge.ff only && git config pull.rebase true`.

## Deployment

Vercel, static (decided 2026-11-20). The project's **Root Directory is `frontend`**, configured by
`frontend/vercel.json`: build command, clean URLs, immutable caching for hashed assets, and the
security headers (CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`). Every PR gets a
preview URL; `main` is production. Vercel Web Analytics is the only third-party script, and it
sets no cookies (see `/privacy`).

To change content, edit `frontend/content/*.yaml` and open a PR: the build fails with a list of
problems if the content does not validate.

## Not set up

- **Custom domain**: the site is on `michele-talks.vercel.app`. A custom domain means changing
  `SITE_URL` in `frontend/vite.config.ts` and adding the domain in Vercel, so canonical URLs, share
  images and the sitemap follow.
- **Google Search Console**: not verified yet.
- **groma CI action** (`MrLesk/groma.md-action`): optional, not added.
