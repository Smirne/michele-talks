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

**Answer: yes. Recommendation: ship in v1, the compact "stage strip"**, replacing the
placeholder. It answers what an organiser checks first: *is this speaker active, which talk
has been given most, in which language.* With the current content it says: 14 appearances
in 6 cities since 2015, *From Kubernetes to Kilowatts* given 6 times, and most appearances
in Q4 2026.

### Iterations

1. **Stage record** (talk swimlanes × quarters, lettered dots): read well, but was **755px
   tall at 1280 and 971px at 375**. The owner's review: "nice but very big, not a fit for
   the Home page". Kept in history at commit `3ced7cd`. If wanted, the On stage page could
   use it later.
2. **Stage strip** (built): one strip of the last two years, one small dot per appearance
   stacked by month, plus one summary sentence naming the most given talk. **305px tall at
   1280, 323px at 375**, about the height of the other Home stickers.
3. **Placement + links** (owner review: "strip fits, maybe on the right after the invite";
   "keep the tooltip / link to the talk"). On desktop the strip sits under "Invite me to
   speak" in the right column, and the two stay in view together (sticky). On mobile it
   follows the invite, before "Browse the talks". Every dot of a catalogue talk links to
   that talk's page. Every dot shows an ink sticker tooltip (talk title, event · date) on
   hover **and** on keyboard focus.

### Directions considered (desk-checked against the real content)

| Direction | Verdict | Why |
|---|---|---|
| Topics↔talks network | Dropped | 7 visible talks, ~30 topics, only 3 topics shared by 2 talks: mostly disconnected stars. Needs a layout library or hand placement; hard to make accessible; says "topics", which the Talks page already lists. |
| Map of appearances | Dropped | 7 of 14 appearances are in Milan, so dots pile on one point; needs a basemap asset (weight, licence) and still says little beyond "Northern Italy". |
| Stage record (talk swimlanes × quarters) | Built, then cut to the strip | Most informative, but too big for a Home slot (see Iterations). |
| **Stage strip** (one strip × months) | **Recommended** | Shows cadence, recency and language; the most given talk is named in words; plain HTML list + CSS grid. |

### What was built

- `frontend/src/features/home/stage-record/`: `buildStageStrip()` (pure, 5 unit tests) and
  `StageRecord` (component + CSS module). Home renders it in the existing `graph` slot.
- 24 month columns (two calendar years), dots stacked from the bottom; faint quarter
  guides, a solid line between years. Language is given by **shape and colour** (English a
  pink circle, Italian a teal square); upcoming appearances have a dashed outline. The
  summary counts all appearances (since 2015) and links the talk given most.
- Accessibility: a `section` labelled by its heading; the dots are a labelled list
  ("Appearances in 2025 and 2026, one dot each, by month"), each dot carrying "Event,
  date, in Language[, upcoming]" as visually hidden text (and `title` for mouse users);
  years and legend are `aria-hidden` because each dot says the same in words. A dot of a
  catalogue talk is a link named "Talk: event, date, in Language"; the visual tooltip is
  `aria-hidden` (it repeats the link name).
- Dots are 10px in a narrow card and 14px at ≥560px of card width (container query). No
  horizontal scroll at 375px or 1280px (checked).
- Screenshots (tooltip open): [375px](stage-record-375.png),
  [1280px](stage-record-1280.png); placement: [Home at 1280px](home-1280.png).

### Cost

- **No new dependency.** Bundle vs the base commit: Home chunk JS 1.21 → 2.66 kB gzip,
  Home CSS 0.97 → 1.55 kB gzip, main chunk +0.2 kB gzip (the strings). About +2.2 kB gzip
  in all.

### Gates (advisory) and security floor

- `mise run frontend:lint` (eslint `--max-warnings 0`): pass, 0 warnings. `tsc -b --noEmit`: clean.
- `mise run frontend:test`: 253/253 pass (5 new model tests, 2 Home tests updated).
- `mise run frontend:build`: pass. `mise run frontend:e2e` (axe contrast sweep, no
  horizontal scroll, at 375 and 1280): 76/76 pass.
- Secret scan (`gitleaks` over full history + new files): no leaks.
- Critical-CVE audit: **tripped on a pre-existing advisory**: `cross-spawn` 7.0.x via
  `eslint` (dev only, GHSA-ghv9-86vm-4v8m, command injection on Windows batch files). Not
  introduced by the spike; cleared with a lockfile-only `pnpm up cross-spawn` (→ 7.1.2,
  inside eslint's `^7.0.6` range; also cleared the 2 highs). Committed separately as
  `chore(deps)`. 1 low remains.

### Open points if promoted

- `GraphPlaceholder` component and its `home.graph.*` strings are still in the tree,
  unused; delete on promotion. Rename the `stage-record` folder/component to match "strip".
- The window is fixed at two calendar years; appearances before it are only counted in the
  summary.
- Dot links are 10–14px (a 5px invisible pad helps pointers): below WCAG 2.5.8's 24px
  target size. The axe sweep only checks contrast, so it does not catch this. Fix on
  promotion, e.g. bigger dots on touch or a "jump to On stage" link per month.
- The tooltip covers the dots stacked above the one you hover (Oct 2026 has 5).
- Mobile order changed: the graph now comes before "Browse the talks" (DOM order = visual
  order). Swap back if the talks link should come first on mobile.
- At 375px the 10px dashed "upcoming" outline is hard to tell from a solid one; check it
  once an upcoming appearance exists.
- No Italian strings (site is English-only).
