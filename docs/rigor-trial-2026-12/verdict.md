# Rigor trial: `mvp` → `production`, 2026-12-13

> **Update:** #32 added the `Frontend build + e2e` CI job and fixed code defects 1–4 below.
> The rest of this page is the record as of the trial.

**Recommendation: keep `mvp`.** Promoting the largest feature found no defect a visitor can
hit and no security finding above low. The four code defects it did find are cheap to fix
without promotion. Finishing it means about 6 more retro plans, 6 owner plan approvals and
6 frontier evals. That money buys paperwork for a static site.

## What was tried

`/wellforge:promote 001 --to production` on `specs/001-site-foundation`, the largest feature,
at revision `c2c709f` (= `origin/main`, #27). The run stopped before the eval and the close,
on purpose (see "Where it stopped").

| Step | Agent | Wall clock | Subagent tokens | Result |
|---|---|---|---|---|
| Retro plan | architect (frontier) | 14 min | 235k | 620-line plan, 4 code defects, 7 ADR candidates, 9 new tasks proposed |
| QE, full | quality-engineer | 7 min | 179k | **PASS** at production thresholds, 2 tests added |
| Security review | owasp-reviewer | 35 s | 29k | **PASS WITH NOTES**: 0 critical / high / medium, 3 low, 2 info |
| Eval | evaluator (frontier) | not run | — | see below |

The three ran in parallel: about 16 minutes wall clock and about 443k subagent tokens, main
loop not counted.

## Gates, measured against the production thresholds

| Check | Production threshold | Now | Blocks in CI today? |
|---|---|---|---|
| Line coverage (frontend) | 80% | **96.6%** | no (advisory at mvp) |
| Branch coverage (frontend) | 70% | **90.7%** | no (advisory at mvp) |
| Coverage (backend scaffolding) | 80 / 70 | 100% / 83% | no |
| Mutation score on changed lines | 60% | 94.7% on the last PR (19 mutants, 1 file) | no (advisory, and not a required check) |
| Lint, typecheck, unit tests | pass | pass (323 tests) | **yes** |
| `pnpm audit --prod` (high+) | none | none | **yes** |
| Semgrep SAST | 0 errors | 0 | **yes** |
| Secret scan | 0 | 0 | **yes** |
| Playwright e2e | pass | 103/103 locally | **no, not run in CI at all** |
| `pnpm run build` | pass | pass | **no, not run in CI** (Vercel builds on deploy) |

The quality bar is already above the production numbers. Promotion would make two of them
blocking. It would not add a single check that CI doesn't run today. **The real gap is that
e2e and the build don't run in CI, and promotion doesn't close it.**

## Defects found: real vs ceremony

**Real (all in code, none visible to a visitor):**

1. **Local `mise` tasks skip after content edits** (medium, dev workflow only).
   `frontend/mise.toml` `sources` cover only `src/**/*.{ts,tsx}`, so after editing
   `content/*.yaml`, CSS, `vite-plugins/` or config, `mise run build` / `mise run test` report
   "sources up-to-date" and do nothing. CI and Vercel are unaffected. The architect reproduced
   it in a scratch project.
2. **Absolute build paths shipped in the JS bundle** (low). `vite-plugins/content.ts` puts
   absolute file paths into the content object it serializes into the bundle. Live, these are
   `/vercel/build/...` (verified on michele-talks.vercel.app): dead bytes, no disclosure. A
   local build carries the developer's home path.
3. **`$` in content would corrupt the prerendered HTML** (low, latent).
   `vite-plugins/prerender.ts` `fillTemplate` passes markup as a `String.replace` replacement
   string, so `` $` ``, `$&` or `$'` in a title or abstract would splice template text into the
   static HTML that crawlers see. No current content contains `$`.
4. **A non-JPEG/WebP `photoSmall` fails the build with an unhelpful resolver error** (low).

Plus one perf observation: an ineffective dynamic import puts the talks code in the main chunk
(363 kB).

**Security hardening notes (low):** the production CSP allows `vercel.live` (only the preview
toolbar needs it); `style-src 'unsafe-inline'`; no HSTS / COOP pinned in `vercel.json`; the
template's `VITE_API_BASE_URL=http://localhost:3000` is still declared.

**Ceremony (documentation drift, not defects):** 001's spec, design and tasks still say
"History" (renamed in #8 with no spec amendment) and "Programme Board" (superseded by 005), and
the graph placeholder AC was superseded by 006. A retro plan per feature mostly re-describes
one shared codebase: the 001 plan already covers routing, content, prerender, SEO and i18n for
every later feature.

## Where it stopped, and why

The production flow needs, in order: the owner approves the plan (a human gate), tasks are
re-synced (9 new tasks, and the closing task re-shaped), then the eval runs and must PASS.
The plan is `status: draft`, and the re-sync would add work items (e2e in CI, the mise fix,
the plugin fixes) that are worth doing at any tier. Running the frontier evaluator against
an unapproved plan would spend money to learn nothing, so the trial stopped there.

The retro plan is kept at [001-retro-plan.md](001-retro-plan.md), outside `specs/`.
Committed under `specs/001-site-foundation/`, it would mark 001 as drifted and fail its mvp
done gate.

## Cost to finish

- **001:** owner plan review, tasks re-sync, 1 eval (frontier), and possibly a fix round.
  Roughly 1 more hour of agent time, plus the owner's review.
- **The other 5 features** (002, 003, 005, 006, 007; 004 is a spike whose look 005 adopted): each needs a retro plan,
  a QE run, a security review and an eval. That is about 4 agents per feature, 15–25 minutes
  and 400–600k subagent tokens each, plus 5 owner plan approvals, so about 20 agent runs and 2–3M tokens.
  Several are small content changes (002, 007), where a plan would be nearly empty.
- **Project tier:** a `copier update --data rigor=production` (a pure re-render pinned to the
  current template commit) flips `quality.yml` so coverage and mutation block. Today's numbers
  pass it.

## What would raise the bar instead (cheaper, and each one closes a real gap)

1. Run the Playwright e2e suite and `pnpm run build` in CI as a required check.
2. Fix defects 1–3 above in one small PR (mise `sources`, relative paths in the content
   module, a replacer function in `fillTemplate`).
3. Optionally, make coverage blocking for the frontend only, without promoting any feature.
   This changes a CI threshold, so it is the owner's call.
