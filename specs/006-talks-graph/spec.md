---
id: '006'
slug: talks-graph
status: done
done: 2026-12-12
rigor: mvp
created: 2026-12-12
approved: 2026-12-12
---

# Stage strip on Home: harden the spiked strip

## Problem
Spike 006 built the "stage strip" on Home (`frontend/src/features/home/stage-record/`): one dot per
Appearance over the last 24 months plus a summary sentence. The owner reviewed it and wants to keep
it as it looks. It still carries spike leftovers: the unused `GraphPlaceholder` component and its
`home.graph.*` strings (`frontend/src/components/graph-placeholder/`), `// SPIKE:` markers at
`frontend/src/features/home/HomePage.tsx:95` and `frontend/src/features/home/stage-record/StageRecord.tsx:48`,
and link dots of 10px or 14px (`StageRecord.module.css:11`, `:177`), below WCAG 2.5.8's 24px target
size, which the contrast-only axe sweep does not catch. Only its pure model has tests
(`stage-record.test.ts`); the rendered behaviours do not. This promotion hardens the strip, it does
not redesign it.

Existing behaviour here was read in the code, not taken from the brief. One brief claim is stale:
the brief says the summary counts "since 2015", but the code counts Appearances since 2025
(`stage-record.ts:5`, `:104`). This spec follows the code.

## User stories

### US-1: No spike leftovers
As the site owner, I want the replaced placeholder and the spike markers gone, so that the tree
only holds what ships.

**Acceptance criteria:**
- AC-1.1: Given the repository, when the feature is done, then the directory
  `frontend/src/components/graph-placeholder/` and any test of `GraphPlaceholder` no longer exist,
  and no file under `frontend/src/` imports it.
- AC-1.2: Given the i18n strings, when the feature is done, then no `home.graph.*` key remains in
  `frontend/src/features/home/strings.en.ts` (or any other strings file), and nothing references
  one.
- AC-1.3: Given the code, when searched for `SPIKE:` under `frontend/src/features/home/`, then there
  are no matches. Each former marker is either fixed or listed under Non-goals below as a stated
  deferred item (the 24px target, AC-2.1).

### US-2: The strip keeps its size; the small targets are a known gap
As the site owner, I want the strip to stay as compact as it ships, and its WCAG 2.5.8 gap stated
and checked, so that a later fix starts from facts and the strip does not grow unnoticed.

Measured on 2026-12-12 with the current content: month columns are 17px wide at 1280px and 12px
at 375px, stacked dots sit 13px apart, and one month (Oct 2026) holds 4 link dots. Neither 24x24
targets nor 2.5.8's spacing exception fit without a redesign, so the owner deferred the 24px
target (see Non-goals). The 5px invisible pad around each link dot stays.

**Acceptance criteria:**
- AC-2.1: Given a link dot, when rendered, then its pointer area is larger than the dot (the pad
  extends at least 5px beyond the dot on every side), and the code carries no `SPIKE:` marker for
  it: the gap is a deferred item in this spec, referenced from the code.
- AC-2.2: Given the strip at 1280px and at 375px viewport width, when the height of the strip's
  section is measured, then it is about 288px at 1280px and about 302px at 375px, each within 4px
  (measured 2026-12-12; the brief's 305/323px were measured on older content), and the dots keep
  their visual size, shapes and colours (US-3).
- AC-2.3: Given the strip at 375px and at 1280px, when the page is checked, then it does not scroll
  horizontally and the axe contrast sweep still passes.

### US-3: The strip says what an organiser asks first
As an event organiser, I want a glance at cadence, recency and language, so that I can tell whether
the speaker is active and which talk is battle-tested.

**Acceptance criteria:**
- AC-3.1: Given Appearances in the last 24 months, when the strip renders, then it has exactly one dot
  per Appearance in that window, placed in the column of its month and stacked from the bottom by
  date within a month; the columns span two calendar years, with a year line where the year changes.
- AC-3.2: Given an English Appearance and an Italian one, when rendered, then the English dot is a
  pink circle and the Italian dot is a teal square, and the legend shows both.
- AC-3.3: Given an upcoming Appearance (dated after today), when rendered, then its dot has a dashed
  outline and its accessible name ends with the word "upcoming"; a past one has a solid outline.
- AC-3.4: Given a dot of an Appearance whose Talk is published (not hidden) in the catalogue, when
  rendered, then it is a link to `/talks/<slug>` of that Talk; a dot with no catalogue Talk, or a
  hidden one, is not a link.
- AC-3.5: Given any dot, when the pointer hovers it or it receives keyboard focus, then a tooltip
  shows the event and date (and the Talk title for a catalogue Talk), and it is hidden otherwise.
- AC-3.6: Given an Appearance with `facilitation: true`, when the strip is built, then it has no dot
  and is not counted in the totals.
- AC-3.7: Given published Talks given since 2025, when the summary renders, then its sentence names
  the most-given Talk by its short title, with its count, as a link to `/talks/<slug>`; ties go to
  the most recent; hidden Talks are ignored; with none, the sentence has no Talk part.
- AC-3.8: Given no non-facilitated Appearance, when Home renders, then the strip is omitted and the
  rest of Home is unchanged.

### US-4: The hardening is checked in CI
As the site owner, I want these behaviours covered by tests, so that a later edit cannot quietly
break them.

**Acceptance criteria:**
- AC-4.1: Given AC-2.1 to AC-2.3 and AC-3.1 to AC-3.8, when the test suites run, then each has at
  least one automated test (unit, component or e2e); the existing five model tests keep passing.
- AC-4.2: Given the `frontend/` directory, when `pnpm exec eslint . --max-warnings 0`,
  `pnpm exec tsc -b --noEmit` and `pnpm exec vitest run` run, and `mise run frontend:e2e` runs, then
  all four pass.

## Non-goals
- Redesign: the strip keeps its look, height and placement (right column under "Invite me to speak"
  on desktop; before "Browse the talks" on mobile).
- Deferred, owner's call 2026-12-12: WCAG 2.5.8 target size for the link dots. The dots stay 10-14px
  with a 5px invisible pad; 24px targets need a redesign (taller rows and wider columns, an
  equivalent linked list of the strip's Talks, or dots that are not links). Revisit with that
  redesign.
- Deferred, as spike findings: the window stays fixed at two calendar years (older Appearances count
  only in the summary); the `stage-record` folder and component keep their names (renaming to
  "strip" later); the tooltip may still cover dots stacked above the hovered one (Oct 2026 has 5);
  the mobile order (the strip before "Browse the talks") stays; no Italian strings (site is
  English-only).
- Deferred, to check once an upcoming Appearance exists: whether the dashed outline is legible at
  10px at 375px. AC-3.3 only requires that it is dashed.
- No new dependency; no interaction beyond links and tooltips (no zoom, filter or animation).
- No change to the Appearance or Talk content, and no change to the On stage or Talks pages.

## Decisions
- 2.5.8 target size: deferred by the owner on 2026-12-12 (see Non-goals), after the measurement in
  US-2 showed it cannot be met without a redesign.
- The summary counts Appearances since 2025 (`FROM_YEAR`, "before 2025 there is a single talk",
  the owner's call recorded in the code); the brief's "since 2015" is stale.
