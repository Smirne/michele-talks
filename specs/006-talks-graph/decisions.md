# Decisions — Stage strip on Home (promotion of spike 006 to mvp)

Choices the agents made that the spec and tasks did not dictate. Disagree with one?
It is drift: amend the spec and re-sync tasks — do not quietly edit the code.

## Spec · product-owner + main loop · 2026-12-12
- reinterpretation: the strip heights in AC-2.2 are today's (288px at 1280, 302px at 375), not the brief's 305/323px — why: measured on 2026-12-12; the content changed after the spike — where: `specs/006-talks-graph/spec.md` AC-2.2
- assumption: the summary counts Appearances since 2025, as the code does, not "since 2015" as the brief says — why: the code records it as the owner's call — where: `frontend/src/features/home/stage-record/stage-record.ts`
- scope: the `SPIKE:` search covers all of `features/home/`, not only `stage-record/` — why: the other marker was in `HomePage.tsx` — where: spec AC-1.3

## T2 · frontend-dev · 2026-12-12
- default: CSS-module classes are asserted by name fragment (`/_en_/`, `/_it_/`, `/_upcoming_/`) — why: vitest keeps the source name inside the hashed class — where: `frontend/src/features/home/stage-record/StageRecord.test.tsx`
- default: `window.scrollTo` is stubbed in the test file, as `HomePage.test.tsx` does — why: the router's scroll restoration otherwise logs a jsdom error — where: `frontend/src/features/home/stage-record/StageRecord.test.tsx`

## T3 · frontend-dev · 2026-12-12
- assumption: the pad check asserts each `::after` side (top/right/bottom/left) is at most -5px — why: the spec says the pad extends at least 5px on every side — where: `frontend/e2e/stage-strip.e2e.ts`
- default: the keyboard check Tabs from the summary's top-talk link to the first dot rather than focusing the dot directly — why: a real Tab proves keyboard reachability — where: `frontend/e2e/stage-strip.e2e.ts`
