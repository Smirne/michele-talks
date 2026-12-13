# QE report: 001 site-foundation

## QE verdict: PASS (advisory mode, rigor mvp; coverage advisory)   (measured at d1ff387)

Scope: T1-T9, T11. Out of scope: T10 and AC-1.5 (owner), AC-1.1/1.2 (delivered at design). No check was blocked. This pass added no code (nothing to fix or test beyond what exists), so the gate numbers are for the handed-over commit.

## Gates
| Check | Threshold | Actual | Result |
|---|---|---|---|
| Lint (`pnpm lint`, max-warnings 0, incl. jsx-no-literals) | 0 findings | 0 | ✓ |
| Typecheck (`pnpm typecheck`) | 0 errors | 0 | ✓ |
| Unit/component tests (`pnpm test --run`) | all pass | 126/126, 14 files | ✓ |
| Build (`pnpm build`) | passes | passes | ✓ |
| Dependency audit (`pnpm audit --prod`) | no critical | no known vulnerabilities | ✓ |
| Browser checks (`mise run frontend:e2e`) | all pass | 26/26 (chromium) | ✓ |
| Secret scan (gitleaks, `main..HEAD` 18 commits, plus working tree `--no-git`) | 0 leaks | 0 leaks | ✓ |
| SAST-high | 0 | no SAST tool configured; none ran | not run (see Notes) |
| Line coverage | production floor 80% | 87.92% lines, 88.99% branch, 90.47% funcs, 87.92% stmts | ADVISORY (above floor; no gap) |

Coverage note: the 0% rows are `playwright.config.ts`, `e2e/site.e2e.ts`, `App.tsx`, `main.tsx` and the type-only `types.ts`; these are config, entry points and e2e files that unit tests do not execute. `vite-plugins/content.ts` is 80.59% (lines 39-41, 75-85 uncovered).

## AC verification
| AC | Evidence | Result |
|---|---|---|
| AC-1.3 | HomePage.test (D card with alt text, caption links to welld.ch); browser: img "D, the WellD mascot, holding a magnifying glass" with "WellD" link to https://www.welld.ch | ✓ |
| AC-1.4 | design.md records the chosen direction; `styles.test.ts` covers tokens | ✓ |
| AC-2.1 | App.test (5 links, hrefs, one aria-current); e2e nav visible; browser: Home/Profile/Talks/History/Contact each open the matching page | ✓ |
| AC-2.2 | App.test (unknown path, `/talks/does-not-exist`); browser: `/talks/nope` shows h1 "Page not found" | ✓ |
| AC-2.3 | HomePage.test (intro, `/talks` link, contact link + mailto); e2e above-the-fold 1280x800 | ✓ |
| AC-2.4 | HomePage.test; browser: region "Reserved area for the future talks graph" | ✓ |
| AC-3.1 | ProfilePage.test; browser: name, photo (alt "Portrait of Michele Giacobazzi", 800px natural width), bio paragraphs, 6 topics | ✓ |
| AC-3.2 | ProfilePage.test; browser: WellD link in text and footer to https://www.welld.ch | ✓ |
| AC-4.1 | talks.test; browser `/talks`: 5 talks, each with title, summary, "35 minutes", level, format, EN/IT badges | ✓ |
| AC-4.2 | talks.test (upcoming and past groups, shown only when non-empty); browser detail shows Abstract and Past group | ✓ |
| AC-4.3 | talks.test; browser: "Also given as" lists 6 titles, each with an IT/EN badge | ✓ |
| AC-4.4 | validate/plugin tests (hidden removed); e2e hidden address renders "Page not found"; browser: both hidden slugs absent from Home, Talks and History (9 `/talks` links on History, none hidden); `grep` of `dist/` finds neither hidden title nor slug | ✓ |
| AC-5.1 | history.test; browser: event, date, "City, Country", one badge on every row | ✓ |
| AC-5.2 / 5.2b | schedule.test (today is not upcoming, tomorrow is, ordering, empty) and history.test with fixed `now`; browser: "Upcoming" above "Past", past newest first. The site is built from fixed data and upcoming is computed at render | ✓ |
| AC-5.3 | content.test, history.test; browser: "Slides (IT)", "Video (EN)" | ✓ |
| AC-5.4 | history.test (link to `/talks/<slug>`); browser: History rows link to talk details | ✓ |
| AC-5.5 | content.test, history.test; browser: "Presented as ..." shown on rows | ✓ |
| AC-5.6 | content.test, history.test; browser: notes visible, e.g. "Facilitator of a working table." | ✓ |
| AC-5.7 | content.test, history.test; browser: "Event page" link on rows | ✓ |
| AC-6.1 | ContactPage.test; browser: mailto email as link text plus 8 profile links | ✓ |
| AC-7.1 | plugin reads YAML at build; `content.test.ts` "validates unchanged" and "omits hidden"; the rendering pages are data-driven (verified live: content in YAML renders with no page edit) | ✓ (indirect: there is no single test that adds a new item and asserts it renders) |
| AC-7.2 | validate.test (8 error cases, file/item/field) and plugin test (invalid fixture dir throws; fails at start even if nothing imports it) | ✓ |
| AC-8.1 | content.test, talks.test, history.test; browser: badges on talks, appearances and resources; 7 `lang="it"` elements on History | ✓ |
| AC-8.2 | all rendered text English (browser walk of every page) | ✓ |
| AC-8.3 | `i18n/lint.test.ts` (ESLint API flags a JSX literal), `t.test.ts`; `pnpm lint` clean with `react/jsx-no-literals` | ✓ |
| AC-9.1 | e2e reflow at 375x812 on all 8 routes (scrollWidth <= 375, 5 nav links visible); browser: scrollWidth 360 at 375 on History, Talks, Talk detail, Profile, Contact | ✓ |
| AC-9.2 | e2e axe WCAG 2.1 A/AA with 0 violations on all 8 routes | ✓ |
| AC-9.3 | e2e `getAnimations()` empty on all 8 routes under reduce. Check is not vacuous: Home has 1 running animation without reduce and 0 with it | ✓ |
| AC-1.5 / AC-1.1 / AC-1.2 | out of scope for this pass | n/a |

## Keyboard pass (Chromium, dev server http://localhost:5173)
- Tab order on Home: Skip link, wordmark, Home, Profile, Talks, History, Contact, WellD (the D card caption link in main), Open the talks, Contact details, email, next-appearance link. Every stop shows a 3px solid rgb(180,58,8) (`--signal`) outline.
- Skip link: first Tab stop, becomes visible at (16,16) 179x40, Enter sets `#main` and moves focus to `<main>`.
- Nav link (Talks, via Enter): focus lands on the new page's h1 ("Talks"), `document.title` is "Talks | Michele Talks". The next Tab moves to the first talk title link.
- `/history` title "History | Michele Talks"; `/talks/nope` and the hidden talk address show "Page not found | Michele Talks".
- Console: no errors or warnings (React DevTools info only).

## Defects
None at blocking level.

Observations (non-blocking, not defects against any AC):
1. After the skip link is activated, `<main>` receives focus with `outline: none`. Focus is programmatically placed on a non-interactive container, so no ring is expected; flagged for owner awareness only.
2. AC-7.1 has indirect evidence only (see table).

## Environment faults
None.

## Notes
- SAST-high: the repo has no SAST tool wired (no semgrep or CodeQL config found in the project's mise tasks). Per the brief this row would block if findings existed; nothing ran, so nothing is claimed. Recommend the caller confirm whether the central CI gate runs SAST on the PR.
- Secret scan used gitleaks 8.x at /opt/homebrew/bin/gitleaks; betterleaks and trufflehog are not installed.
- Verdict note: all blocking rows that could run (lint, typecheck, secret scan) are green. The SAST row did not run because no tool is configured, not because a tool failed; at mvp this is recorded, not blocking.

## Recommendations
- An owasp-reviewer pass is not required: the feature is a static SPA with no auth, no input handling, no uploads, no backend. The only new dependencies are zod, yaml, TanStack Router and fontsource packages; `pnpm audit --prod` is clean.


## Production promotion QE — 2026-12-13 @ c2c709f

## QE verdict: PASS (full mode, rigor production)   (measured at c2c709f + 2 uncommitted test additions; lint, typecheck and unit tests re-run after them)

Scope: spec 001 at REV c2c709f, judged at the production tier. Nothing was blocked, except that semgrep could not run locally (no `pipx`/`semgrep` installed; I did not download them). CI ran it on this exact commit, which is the evidence for that row. Product code was not touched. The mvp report above is left as it was; its findings are the previous pass and this one re-measures everything.

### Gates
| Check | Threshold | Actual | Result |
|---|---|---|---|
| Lint (`pnpm run lint`, eslint `--max-warnings 0`) | 0 | 0 findings (5.1 s) | ✓ |
| Typecheck (`pnpm run typecheck`, `tsc -b --noEmit`) | 0 errors | 0 (1.8 s) | ✓ |
| Unit/component tests (`vitest run --coverage`) | all pass | 323/323, 29 files (3.7 s). 320/320, 28 files before my 3 added tests | ✓ |
| Line coverage | ≥80% | 96.58% (565/585) | ✓ |
| Branch coverage | ≥70% | 90.70% (449/495); statements 95.78%, functions 95.61% | ✓ |
| `pnpm audit --prod --audit-level high`, frontend | no high/critical | "No known vulnerabilities found" | ✓ |
| `pnpm audit --prod --audit-level high`, backend | no high/critical | "No known vulnerabilities found" | ✓ |
| Build (`pnpm run build` = `tsc -b && vite build`, prerender included) | passes | passes (3.7 s). One rollup warning, see Observation 1 | ✓ |
| Playwright e2e (`mise run frontend:e2e`, Chromium, against `vite preview`) | all pass | 103/103 (7.6 s tests, 16.6 s total) | ✓ |
| SAST (semgrep, p/typescript-equivalent central rules) | 0 blocking | local: not run (no pipx/semgrep). CI run 49173320968 on c2c709f, "Frontend quality / quality" job 151268967574: "Ran 26 rules on 184 files: 0 findings", "Findings: 0 (0 blocking)" | ✓ (CI evidence) |
| Secret scan (betterleaks) | 0 leaks | CI run 49173320968, job 151268967109 on c2c709f: "no leaks found" | ✓ (CI evidence) |
| CI run on this commit | all jobs green | run 49173320968, push to main, c2c709f: 8/8 jobs success (security floor, backend, frontend, both mutation jobs, commit-lint, linear history, ui-slop advisory) | ✓ |
| Mutation (production threshold 60% on changed lines) | ≥60% | No changed lines against main in this worktree (HEAD is main), so a diff run is vacuous. CI's whole-package run on c2c709f: 94.7% (18 detected, 1 survived, 0 uncovered, 19 mutants in 1 file). I did not run Stryker locally. | ✓ (CI evidence, weak: see Observation 6) |
| Prettier | not a CI gate | `prettier --check` flags only gitignored `coverage/` output, `test-results/` and `pnpm-lock.yaml`; no source file | n/a |

Slow steps, wall clock: e2e 16.6 s (build included), build 3.7 s, vitest 3.7 s, lint 5.1 s, typecheck 1.8 s. I waited for the e2e port to free up (see Environment faults), which took longer than all of these together.

### AC verification (001, against the site as it is at c2c709f)
"Superseded" means a later approved spec changed the behaviour on purpose. The check is then against the later spec, and this is not a FAIL.

| AC | Evidence | Result |
|---|---|---|
| AC-1.1 | 5 sketches exist: `specs/001-site-foundation/sketches/01-backstage.html`, `02-slide-deck.html`, `03-programme-board.html`, `04-sticker-sheet.html`, `05-margin-notes.html` | ✓ (delivered at design) |
| AC-1.2 | design.md "Comparison" table (palette, heading face, layout differ per row) | ✓ (documentary) |
| AC-1.3 | design.md F1: sketches 1, 2, 4, 5 show D, sketch 3 the WellD logo. `grep` finds mascot/WellD in 01, 02, 04, 05, none in 03; 03 uses the logo asset | ✓ |
| AC-1.4 | design.md "Chosen direction (owner, 2026-11-19, AC-1.4)": Programme Board + D card, with palette, faces, layout and signature | ✓ historical. The built direction was later replaced by Sticker Sheet, see AC-1.5 |
| AC-1.5 | design.md records the owner's confirmation of 2026-11-20 on the PR #2 preview | ✓ historical. Superseded by 005 (owner-approved Sticker Sheet adoption; the backup direction 4 named in design.md became the shipped look). 005 AC-1.1 to AC-1.4 cover the current look |
| AC-2.1 | App.test: 5 nav links with hrefs on every route; e2e; live: Home, Profile, Talks, On stage, Contact each open their page (h1 and title checked). Label and URL "History" → "On stage" `/on-stage`: superseded, see Documentation gap 1 | ✓ (superseded in label/URL) |
| AC-2.2 | App.test (`/nowhere`, `/talks/does-not-exist`, `/profile/extra`); NotFoundPage.test; live `/nope`: h1 "Page not found" plus a link to `/` | ✓ |
| AC-2.3 | HomePage.test (intro, Talks CTA, contact link and mailto). Live at 1280×800: "Contact details" link bottom at y=438, email at y=503; e2e "Home: Contact path ends within the fold". The Talks CTA "Open the talks" is now below the fold (y≈1271) and the nav Talks link is the always-visible way. Fold requirement for the Talks CTA: superseded by 005 AC-2.1/AC-2.2 (decisions.md line 30 records the edit to the e2e). The AC text only requires the Contact path in the fold. | ✓ |
| AC-2.4 | Placeholder no longer exists. Superseded by 006 (AC-1.1 removes `graph-placeholder`; the "Stage record" strip fills the slot: HomePage.test "shows the stage record in the graph slot"). Live: Home shows "Stage record: 12 talks and workshops in 6 cities since 2025…" | superseded by 006 |
| AC-3.1 | ProfilePage.test (name as h1, photo with content alt, extended bio paragraph by paragraph, topics list); live: name, photo `alt="Portrait of Michele Giacobazzi"` 800×800, bio, topics | ✓ |
| AC-3.2 | **New test** `src/app/App.test.tsx` "the Profile page mentions WellD and links to www.welld.ch (AC-3.2)". Seen to fail when the expected href is broken. Prerendered `dist/profile.html`: the bio names WellD 4 times as plain text and the only `welld.ch` link in the page is the footer logo link. The in-text link was removed by 003's Profile rework. | ✓ literal (see Documentation gap 3) |
| AC-4.1 | talks.test ("lists every talk with title link, summary, duration, level, format and badges"), content.test TalkCard; live `/talks`: 5 talks (8 in YAML − 2 hidden − 1 not offered, the latter per 002 AC-4.1) with all fields and EN/IT badges | ✓ |
| AC-4.2 | talks.test "shows the title, meta, the full abstract, and both appearance groups", "only the groups that have entries"; live: Kilowatts page has Abstract + Past; Upcoming present on `agents-built-the-graphics` | ✓ |
| AC-4.3 | talks.test "Also given as"; live: "Also given as (5 other titles)", each row with its language. Wording and collapse: superseded in part by 002 AC-1.2 | ✓ |
| AC-4.4 | validate.test, content.test ("omits hidden talks"), e2e "hidden talk address renders Page not found" and axe/reflow/motion on that route. Live check of the build: `grep -ri` of `dist/` for the hidden titles ("What the AOT Cache Actually Costs", "Row-Level Security on TimescaleDB Hypertables"), their slugs and unique abstract phrases returns 0 files; `sitemap.xml` has 12 URLs, none hidden. (Generic words like "AOT cache" appear in published content, a different context.) | ✓ |
| AC-5.1 | history.test, AppearanceRow tests; live: 16 appearances in YAML = 2 upcoming + 14 past on On stage, each with event, date, place or "Online" and one language badge; the first 5 past are shown and the rest load via "Show more" (005 AC-4.1 to AC-4.5, e2e "scrolling to the end loads every past appearance") | ✓ (progressive loading: superseded in presentation by 005) |
| AC-5.2 / 5.2b | schedule.test (today is not upcoming, tomorrow is, ordering, empty) and history.test with fixed `now`. Live with a faked browser clock on `/on-stage`: 2026-12-13 → headings "Upcoming", "Past"; 2030-01-01 → only "Past"; 2027-03-09 (the last date, "today") → only "Past"; 2027-03-10 → only "Past" | ✓ |
| AC-5.3 | content.test ResourceLink, history.test; live "Slides (IT)", "Video (EN)" | ✓ |
| AC-5.4 | history.test; live: rows link to `/talks/<slug>` (e.g. Home and On stage rows) | ✓ |
| AC-5.5 | AppearanceRow test "shows the title used at the event, linking to the catalogue talk"; live rows show the event-specific title | ✓ |
| AC-5.6 | history.test; live note text, e.g. "Recorded; the video will be published on Improove Play.", "Roundtable facilitator, not a talk." | ✓ |
| AC-5.7 | history.test; live "Event page" links | ✓ |
| AC-6.1 | ContactPage.test (mailto link with the address as text, profiles list); live: email, "Write me an email", "Book a call" (005), "Elsewhere online" with LinkedIn, X, GitHub, Speakerdeck, Sessionize, WellD | ✓ |
| AC-7.1 | **New test** `src/content/content-to-pages.test.tsx`: copies a valid fixture dir, appends one talk and one appearance to the YAML only, runs the real `loadContent`, and asserts the talk is on Talks and the appearance (linking to the new talk) on On stage; plus a control that neither shows without the edit. Seen to fail when the appearance append is disabled. | ✓ (was indirect only in the mvp report) |
| AC-7.2 | validate.test (named file/item/field for missing field, unknown language incl. nested, 3 bad dates, missing talk ref, hidden talk ref, bad eventUrl, duplicate ids, reports every error at once); content.test "throws one error naming file, item and field" and "fails the build at start when content is invalid, even if nothing imports it" | ✓ |
| AC-8.1 | content.test/LanguageBadge, history.test, talks.test; live: badges on Talks, talk page rows and On stage; Home rows read "in Italian"/"in English" (006's strip) and upcoming rows carry an EN badge; 5 `lang="it"` elements on On stage | ✓ |
| AC-8.2 | live walk of every page: interface text is English (Italian only in content titles and bios) | ✓ |
| AC-8.3 | `src/i18n/lint.test.ts` (rule flags a JSX literal) and `pnpm run lint` clean with `react/jsx-no-literals`; t.test | ✓ |
| AC-9.1 | e2e reflow at 375×812 on all 10 routes; sweep.e2e at 375 and 1280; live at 375: `scrollWidth` 375, all 5 nav links inside the viewport | ✓ |
| AC-9.2 | e2e axe WCAG 2.1 A/AA 0 violations on all 10 routes plus the open stage gallery and card dialog; sweep contrast at 375 and 1280 | ✓ |
| AC-9.3 | e2e `getAnimations()` empty under reduced motion on all 10 routes; styles.test "disables animation and transitions under prefers-reduced-motion" | ✓ |

All 25 ACs (counting 5.2b) pass or are superseded. Coverage of the superseded set: AC-2.4 by 006, AC-1.4/AC-1.5 by 005, and presentation changes to AC-2.1, AC-2.3, AC-4.3, AC-5.1 by 005 and 002.

### Defects
None. No real defect at any severity that changes an AC outcome.

Observations (real, low, not blocking; none breaks an AC):
1. Build warning on every build: `[INEFFECTIVE_DYNAMIC_IMPORT] src/features/talks/index.ts is dynamically imported by src/app/router.tsx but also statically imported by src/app/TalkDetailRoute.tsx`. The Talks route is lazy in `router.tsx` (`/talks`) but `TalkDetailRoute.tsx` imports the same module statically, so it lands in the main chunk (index-*.js 363.5 kB, 115 kB gzip). Perf only. Severity: low.
2. The static prerendered HTML groups "Upcoming" at build time (the build's clock); the browser re-renders with `createRoot` and recomputes from the visitor's date, which I verified with a faked clock. A visitor without JavaScript, or a crawler, sees the grouping as of the last deploy. Inferred from the code (`HistoryView` defaults `now = new Date()`; `main.tsx` uses `createRoot`), not tested without JS. Severity: low, and arguably inside AC-5.2's own "checked when the page is viewed" wording because JS is the viewer.
3. `/_vercel/insights/script.js` returns 404 under `vite preview` (console error on every page). It is only served on Vercel; not a product defect.

### Documentation and ceremony gaps (not product defects)
1. "History" → "On stage" and `/history` → `/on-stage` was done in commit 1c04492 (#8, "feat(frontend): rename History to On stage") with no spec amendment. Specs 003 and 005 use "On stage" only afterwards; the caller's note that 003 renamed it does not match the files (003 has no such AC). 001's spec.md, tasks.md and design.md still say History. Suggest a one-line amendment in 001 citing 005 and #8.
2. 001 design.md "Chosen direction" (Programme Board) and T11 (Home h1 "On the programme", document title "Michele Talks") are stale: Home's h1 is now the speaker's name; document titles read "<Page> | Michele Giacobazzi" (latest commit c2c709f, "Michele Giacobazzi as the site identity"). The mvp section above still quotes "| Michele Talks".
3. AC-3.2: the Profile page now links to WellD only through the site-wide footer logo. 003's Profile rework dropped the in-text WellD sentence and its link, and the test that covered it. The AC still passes literally. The owner should decide if an in-text link is intended; if so, 001 or 003 needs an amendment, and if not, nothing to do.
4. `@vercel/analytics` is installed and `inject()` runs in `main.tsx`. 001 lists "Analytics, cookie banners" under non-goals. A Privacy page exists (`/privacy`), but I found no spec that approved the change (it arrived with the launch polish commits, not a spec-driven feature). Not an AC violation, but a scope item with no spec record.
5. spec.md frontmatter still says `rigor: mvp`; `/wellforge:promote` should update it.
6. The CI mutation run on c2c709f mutated 19 mutants in 1 file, so the 94.7% score says little about the other ~180 source files. This is a gates-config observation, not a 001 finding. At production the threshold applies to changed lines only; for a PR touching real source I would expect a real run.

### Environment faults
- `mise run frontend:e2e` failed on the first attempt: `http://localhost:4179 is already used`. A vite preview from another worktree (`.../worktrees/facts/frontend`, PID 10105, started 23:51:55) held the port, and `playwright.config.ts` pins `PORT = 4179` with `reuseExistingServer: false`. I did not kill another session's process; I polled until the port was free and re-ran, and it passed 103/103. Concurrent worktrees running e2e collide on this port. Not a product defect.
- My own ad-hoc probes used a preview on port 4190, which I stopped.

### Tests added (uncommitted, per instruction)
- `frontend/src/content/content-to-pages.test.tsx` (new, 2 tests): AC-7.1, YAML-only addition appears on Talks and On stage; control without the addition. Negative control seen red.
- `frontend/src/app/App.test.tsx` (+1 test, 13 lines): AC-3.2. Negative control seen red.
Both pass lint, prettier and `tsc`. After them: lint 0, typecheck 0, vitest 323/323, coverage unchanged at 96.58% / 90.70%.

### Not run / limits
- semgrep locally (not installed; CI evidence used, above).
- Stryker locally (no changed lines to mutate against main; CI's whole-package result used).
- Cross-browser: Chromium only, as configured.
- No owner re-confirmation is needed for AC-1.5; the confirmation of 2026-11-20 stands in design.md, and the later look change was owner-approved in 005.
- owasp-reviewer: not required for 001 itself (static site, no auth, no input handling beyond static content, no uploads).
