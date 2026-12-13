## QE verdict: PASS (advisory mode, rigor mvp - coverage and mutation advisory)   (measured at b93752c)

Ran from frontend/: eslint, tsc -b, vitest, build, playwright. CI-only checks (secret scan, SAST) not read: no CI run
was inspected in this pass (see Blocked).

| Check | Threshold | Actual | Result |
|---|---|---|---|
| AC-1.1 open gallery from page photo (click/Enter/Space), uncropped | covered | vitest `PageStagePhoto > opens the gallery at the page photo...`; e2e `/talks, /on-stage, /contact: the photo opens the stage gallery, keyboard only` | PASS |
| AC-1.2 only `stage: true` past photos, newest first | covered | vitest `stageGallery > holds only stage photos of past appearances, newest first, captioned`; `finds a photo ... and not a promo card` | PASS |
| AC-1.3 "event · date", credit, Prev/Next wrap, "n of total" | covered | same vitest + e2e keyboard walk | PASS |
| AC-1.4 Escape/Close closes, focus returns | covered | vitest (focus returned) + e2e keyboard-only | PASS |
| AC-1.5 button with accessible name, alt unchanged | covered | vitest `opens the gallery...(AC-1.5)`; gallery axe tests (vitest + e2e `the open gallery passes axe`) | PASS |
| AC-2.1 On stage caption event · date above credit | covered | vitest `captions the On stage photo...`; e2e `On stage: the photo says where and when` | PASS |
| AC-2.2 "Full photo" link on cropped photo | covered | same vitest + e2e; `fullUrl` set on history photo | PASS |
| AC-3.1 credits (Better Software = GrUSP, Cloud Day = Luigi Di Stefano) | data | appearances.yaml: GrUSP on better-software stage cards, Luigi Di Stefano on Cloud Day card (inspected; no dedicated test asserts the credit text) | PASS (by inspection) |
| AC-3.2 every page photo is a stage photo | covered | vitest `every page photo is a stage photo of the published content` | PASS |
| AC-3.3 more than 2 stage photos refused | covered | vitest `rejects a third stage photo on one appearance`, `accepts two...` | PASS |
| Lint (eslint --max-warnings 0) | 0 | 0 findings | PASS |
| Typecheck (tsc -b --noEmit) | 0 errors | 0 errors | PASS |
| Unit tests (vitest) | all pass | 27 files, 308/308 passed | PASS |
| Build (pnpm build) | succeeds | built OK (pre-existing INEFFECTIVE_DYNAMIC_IMPORT warning, unrelated) | PASS |
| E2E (playwright) | all pass | 99/99 passed (5 in stage-gallery.e2e.ts); sweep at 375/1280 incl. contrast passes | PASS |
| Coverage | advisory | not measured | ADVISORY |
| Mutation | advisory | not run (mvp) | ADVISORY |

Defects: none.
Spec notes (non-blocking): AC-3.1 has no test asserting the credit strings; a data-level test would pin it.
jsdom logs "HTMLCanvasElement.getContext not implemented" from axe-core during vitest; noise only, tests pass.
Blocked: CI secret-scan/SAST evidence (needs `gh run list --commit b93752c`); not executed here, mvp security floor
relies on CI. Owasp-reviewer pass not needed (static content, no input handling).
Tests added: none.
