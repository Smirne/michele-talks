---
type: C4 Component
title: Talks and talk pages
status: stable
groma:
  id: talk-pages
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/talks/TalksPage.tsx
    - scanner: typescript
      file: frontend/src/features/talks/TalksPage.tsx
    - scanner: react
      file: frontend/src/features/talks/TalkDetailPage.tsx
    - scanner: typescript
      file: frontend/src/features/talks/TalkDetailPage.tsx
    - scanner: react
      file: frontend/src/features/talks/TalkAside.tsx
    - scanner: typescript
      file: frontend/src/features/talks/TalkAside.tsx
      symbol: TalkAside
    - scanner: typescript
      file: frontend/src/features/talks/abstract-blocks.ts
    - scanner: typescript
      file: frontend/src/features/talks/other-titles.ts
    - scanner: typescript
      file: frontend/src/features/talks/pick-talk-resources.ts
    - scanner: typescript
      file: frontend/src/features/talks/index.ts
    - scanner: typescript
      file: frontend/src/features/talks/strings.en.ts
      symbol: talksStrings
  group: Pages
description: The catalogue and one page per talk
---

Lists the talks on offer and gives each its own page: summary, abstract (with bullet lists), takeaways, audience, facts, other titles it was given under, slides and recordings, and a way to invite Michele with that talk.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/features/talks/TalkDetailPage.tsx](../../../../../../frontend/src/features/talks/TalkDetailPage.tsx) | [frontend/src/components/content/AppearanceRow.tsx](../../../../../../frontend/src/components/content/AppearanceRow.tsx) | Lists where it was given | React |
