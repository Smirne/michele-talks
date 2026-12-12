---
spec: 006
generated: 2026-12-12
---

# Tasks: Stage strip on Home, promoted from spike to mvp

The strip was built by spike 006 (`brief.md`, `## Findings`) and ships on `main`. This list
hardens it: no redesign, no new dependency. The 2.5.8 target size is deferred by the owner
(spec Non-goals); the strip's look and height must not change.

## Architecture notes
- Components: `frontend/src/features/home/stage-record/` (`StageRecord.tsx`, its CSS module,
  the pure `buildStageStrip()` in `stage-record.ts`); `frontend/src/features/home/HomePage.tsx`
  and `strings.en.ts`; DELETED `frontend/src/components/graph-placeholder/` and the
  `home.graph.*` strings. NEW `StageRecord.test.tsx` (component tests, jsdom + Testing Library,
  rendered with `renderWithRouter` from `@/components/content/test-utils`) and NEW
  `frontend/e2e/stage-strip.e2e.ts` (Playwright against `vite preview`, real content).
- Contracts (DOM the tests bind to, as shipped — do not change it):
  - section `aria-labelledby="stage-record"`, heading "Stage record" (`home.stage.title`);
  - the dots are `ul[aria-label="Appearances in <from> and <to>, …"]` > `li` with inline
    `grid-column` (1-based month column) and `grid-row` (`height - stack`); year guides are
    `li[aria-hidden="true"]`;
  - a dot is `<a href="/talks/<slug>">` for a published Talk, otherwise a `<span>`; classes
    from the CSS module carry `en`/`it` and `upcoming`; the accessible name comes from the
    visually hidden text (`home.stage.dot*` strings), ending in "upcoming" when upcoming;
  - the tooltip is the cell's `span[aria-hidden="true"]` with class `tip`, `display: none`
    unless `.cell:hover` or `.cell:focus-within` (jsdom cannot evaluate this: check it in e2e);
  - the summary `p` names the top Talk as a link to `/talks/<slug>`.
  - CSS modules in vitest: check how existing component tests assert classes (class names may
    be hashed or identity-mapped; follow `vitest.config.ts`), do not add a CSS transform.
- Data model: none. No content change.
- Measurement (2026-12-12, current content): section 288px tall at 1280px, 302px at 375px;
  link dot 10px with a 5px `::after` pad each side (20px pointer box).
- Deferred: WCAG 2.5.8 24px targets (owner's call, spec Non-goals); the two-calendar-year
  window; renaming `stage-record` to "strip"; tooltip overlap on tall stacks; mobile order;
  Italian strings; dashed-outline legibility at 10px.

## Tasks

- [x] T1: Delete the GraphPlaceholder leftovers — refs: US-1, AC-1.1, AC-1.2, AC-1.3 — deps: none
  - touch: `frontend/src/components/graph-placeholder/*`, `frontend/src/features/home/HomePage.tsx`, `frontend/src/features/home/strings.en.ts`, `frontend/src/features/home/HomePage.test.tsx`
  - done when: the `graph-placeholder/` directory is gone; `grep -rn "GraphPlaceholder\|graph-placeholder\|home\.graph" frontend/src frontend/e2e` finds nothing; HomePage.tsx has no `SPIKE:` comment; eslint, tsc and vitest pass.
- [x] T2: Component tests for the strip and the deferred-target note — refs: US-2, US-3, US-4, AC-1.3, AC-2.1, AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.6, AC-3.7, AC-3.8, AC-4.1 — deps: none
  - touch: `frontend/src/features/home/stage-record/StageRecord.tsx`, `frontend/src/features/home/stage-record/StageRecord.test.tsx`, `frontend/src/features/home/stage-record/stage-record.test.ts`
  - done when: the `SPIKE:` comment in StageRecord.tsx is replaced by a plain comment naming the deferred 2.5.8 item in `specs/006-talks-graph/spec.md`; `grep -rn "SPIKE:" frontend/src/features/home` finds nothing; `StageRecord.test.tsx` covers one dot per Appearance in its month column and stack row over two calendar years (with a year guide), EN/IT shape-and-colour classes and the legend, dashed `upcoming` class plus "upcoming" in the name, link to `/talks/<slug>` only for published Talks (span for none or hidden), no dot for `facilitation: true`, the summary linking the most-given Talk with its count, and nothing rendered when there are no non-facilitated Appearances; eslint, tsc and vitest pass.
- [x] T3: e2e check of the strip at 1280px and 375px — refs: US-2, US-3, US-4, AC-2.1, AC-2.2, AC-2.3, AC-3.4, AC-3.5, AC-4.1, AC-4.2 — deps: T1, T2
  - touch: `frontend/e2e/stage-strip.e2e.ts`
  - done when: at both widths the test asserts the section height (288px / 302px, ±4px), no horizontal scroll, every link dot's pointer box (the `::after` pad) extends ≥5px past the dot, the tooltip hidden by default and visible on hover and on keyboard focus (Tab to a dot), and clicking a link dot opens `/talks/<slug>`; `mise run frontend:e2e` passes in full.
- [x] T4: All gates green, spec status → done — refs: all ACs — deps: T1, T2, T3
  - touch: `specs/006-talks-graph/*`
  - done when: the relevant full checks pass; QE verdict PASS; `/wellforge:done` passes its gate and sets `status: done`
