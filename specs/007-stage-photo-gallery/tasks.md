---
spec: '007'
generated: 2026-12-13
synced: 2026-12-14
---

# Tasks: Stage photo gallery

## Architecture notes

- Components: `appearances.yaml` card entries gain `stage: true`; the content schema caps
  them at two per appearance and the content plugin passes the flag through.
  `components/stage-photo` gains the gallery builder and turns the page photo into a button;
  the dialog is shared with `CardViewer` (`components/content/PhotoDialog`).
- Contracts: `stageGallery(appearances, today)` returns
  `{ url, alt, credit?, caption, appearance, card }[]` — past appearances only, newest
  first, `caption` = "<event> · <date>". `STAGE_PHOTOS[page].from = { appearance, card }`
  names the gallery photo a page shows (card = index in that appearance's `cards`).
- Data model: no migration; content YAML only. The Contact photo becomes a card of
  better-software-2026.
- Deferred: photos on appearance rows; swipe.

- [x] T1: Mark stage photos in content, cap two per appearance, pass `stage` through — refs: AC-1.2, AC-3.1, AC-3.3 — deps: none
  - touch: `frontend/src/content/schema.ts`, `frontend/src/content/validate.test.ts`, `frontend/vite-plugins/content.ts`, `frontend/content/appearances.yaml`, `frontend/content/media/cards/*`
  - done when: the content validates, and a test sees a third `stage: true` photo refused
- [x] T2: Gallery builder and page-photo references — refs: AC-1.2, AC-1.3, AC-2.1, AC-3.2 — deps: T1
  - touch: `frontend/src/components/stage-photo/*`
  - done when: unit tests cover order, filtering, captions and that every `from` names a stage photo
- [x] T3: Gallery dialog from the page photo, On stage caption — refs: AC-1.1, AC-1.3, AC-1.4, AC-1.5, AC-2.1, AC-2.2 — deps: T2
  - touch: `frontend/src/components/stage-photo/*`, `frontend/src/components/content/CardViewer*`, `frontend/src/components/content/PhotoDialog*`, `frontend/src/components/content/index.ts`, `frontend/src/features/*/*Page.tsx`, `frontend/src/i18n/common.en.ts`, `frontend/e2e/*`
  - done when: unit and e2e tests open the gallery, step through it, close it with focus back
- [x] T4: All gates green, spec status → done — refs: all ACs — deps: T3
  - touch: `specs/007-stage-photo-gallery/*`
  - done when: lint, typecheck, unit, e2e and build pass
