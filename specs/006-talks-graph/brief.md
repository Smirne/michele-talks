---
id: '006'
slug: talks-graph
rigor: spike
status: done
created: 2026-12-11
done: 2026-12-11
---

# Talks graph on Home (replaces the GraphPlaceholder)

## Question

Can a small, static, accessible visual built only from the existing content (talks, topics,
appearances by event/date/city/language, co-hosts) say something an event organiser values at
a glance — and is it worth shipping in v1, or should the placeholder be removed?

## Build

- Desk-check 3 directions against the real content: topics↔talks network, a map of
  appearances, a talk timeline ("stage record").
- Build the most promising one as `features/home/stage-record/` in the Home `graph` slot, in
  the Sticker Sheet look, no new dependency (HTML + CSS grid, no chart library).
- A pure `buildStageRecord(content, now)` with unit tests; the markup is a real list, so the
  visual is its own text alternative.
- Check 375px and 1280px, the axe sweep, lint/unit/build.

## Out of scope

- Interaction beyond links (no zoom, filter, hover cards); no animation.
- Italian strings (the site is English-only today).
- Removing `GraphPlaceholder` component files: left in place until the decision is made.
- Assumption: "at a glance" for an organiser = how often, how recently, which talks are
  battle-tested and in which language — not topic taxonomy.

## Findings

**Answer: yes. Recommendation: ship in v1** — the "stage record" below, replacing the
placeholder. It answers what an organiser checks first: *is this speaker active, which talk
is battle-tested, in which language.* At a glance the current content says: 14 appearances
in 6 cities since 2015, *From Kubernetes to Kilowatts* given 6 times (5 in Italian, 1 in
English), a clear ramp-up in Q4 2026.

### Directions considered (desk-checked against the real content)

| Direction | Verdict | Why |
|---|---|---|
| Topics↔talks network | Dropped | 7 visible talks, ~30 topics, only 3 topics shared by 2 talks: mostly disconnected stars. Needs a layout library or hand placement; hard to make accessible; says "topics", which the Talks page already lists. |
| Map of appearances | Dropped | 7 of 14 appearances are in Milan, so dots pile on one point; needs a basemap asset (weight, licence) and still says little beyond "Northern Italy". |
| **Stage record** (talk swimlanes × quarters) | **Built** | Shows repetition, recency and language together; plain HTML lists + CSS grid; the markup is its own text alternative. |

### What was built

- `frontend/src/features/home/stage-record/`: `buildStageRecord()` (pure, 4 unit tests) and
  `StageRecord` (component + CSS module). Home renders it in the existing `graph` slot.
- Rows = talks, most given first; hidden talks and no-talk sessions share an "Other
  sessions" row. Columns = quarters of the last two calendar years; dots in one quarter
  stack. Dot colour **and** a letter code give the language (pink EN, teal IT); upcoming
  appearances are dashed. Earlier appearances are counted in a footnote ("Plus 1 earlier,
  back to 2015").
- Accessibility: a `section` labelled by its heading; rows and dots are real lists; each
  dot carries "Event, date, in Language[, upcoming]" as visually hidden text (and `title`
  for mouse users); talk titles link to the talk page; axis and legend are `aria-hidden`
  because each dot already says the same in words.
- Layout: a container query puts the title beside its track at ≥560px of card width,
  above it below that. No horizontal scroll at 375px (checked).
- Screenshots: [375px](stage-record-375.png), [1280px](stage-record-1280.png).

### Cost

- **No new dependency.** Bundle vs the base commit: Home chunk JS 3.27 → 7.09 kB
  (1.21 → 2.60 kB gzip), Home CSS 3.07 → 5.01 kB (0.97 → 1.46 kB gzip), main chunk
  +2.3 kB raw (+0.25 kB gzip, the strings). About +2.2 kB gzip in all.

### Gates (advisory) and security floor

- `mise run frontend:lint` (eslint `--max-warnings 0`): pass, 0 warnings. `tsc -b --noEmit`: clean.
- `mise run frontend:test`: 252/252 pass (22 files; 4 new model tests, 2 Home tests updated).
- `mise run frontend:build`: pass. `mise run frontend:e2e` (axe contrast sweep, no
  horizontal scroll, at 375 and 1280): 76/76 pass.
- Secret scan (`gitleaks` over full history + new files): no leaks.
- Critical-CVE audit: **tripped on a pre-existing advisory** — `cross-spawn` 7.0.x via
  `eslint` (dev only, GHSA-ghv9-86vm-4v8m, command injection on Windows batch files). Not
  introduced by the spike; cleared with a lockfile-only `pnpm up cross-spawn` (→ 7.1.2,
  inside eslint's `^7.0.6` range; also cleared the 2 highs). Committed separately as
  `chore(deps)`. 1 low remains.

### Open points if promoted (`// SPIKE:` and cut corners)

- `GraphPlaceholder` component and its `home.graph.*` strings are still in the tree,
  unused; delete on promotion.
- The window is fixed at two calendar years; when the record grows, consider "last 8
  quarters" or a link to On stage per row.
- Long talk titles make the 1280px rows tall; a short title field in content would help.
- A row's count is in-window only; the 2015 talk (no longer offered) shows in the footnote,
  not as a row. Fine for now; revisit if older history is added.
- No Italian strings (site is English-only).
