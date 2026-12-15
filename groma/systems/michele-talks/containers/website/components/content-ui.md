---
type: C4 Component
title: Content UI kit
status: stable
groma:
  id: content-ui
  parent: website
  code:
    - scanner: typescript
      file: frontend/src/components/content/index.ts
    - scanner: react
      file: frontend/src/components/content/AppearanceRow.tsx
    - scanner: typescript
      file: frontend/src/components/content/AppearanceRow.tsx
      symbol: AppearanceRow
    - scanner: react
      file: frontend/src/components/content/ButtonLink.tsx
    - scanner: typescript
      file: frontend/src/components/content/ButtonLink.tsx
      symbol: ButtonLink
    - scanner: typescript
      file: frontend/src/components/content/button-class.ts
    - scanner: react
      file: frontend/src/components/content/CardViewer.tsx
    - scanner: typescript
      file: frontend/src/components/content/CardViewer.tsx
    - scanner: typescript
      file: frontend/src/components/content/strings.en.ts
      symbol: contentStrings
    - scanner: typescript
      file: frontend/src/components/content/format.ts
    - scanner: react
      file: frontend/src/components/content/LanguageBadge.tsx
    - scanner: typescript
      file: frontend/src/components/content/LanguageBadge.tsx
      symbol: LanguageBadge
    - scanner: typescript
      file: frontend/src/components/content/new-tab.ts
      symbol: NEW_TAB
    - scanner: react
      file: frontend/src/components/content/ResourceLink.tsx
    - scanner: typescript
      file: frontend/src/components/content/ResourceLink.tsx
      symbol: ResourceLink
    - scanner: react
      file: frontend/src/components/content/TalkCard.tsx
    - scanner: typescript
      file: frontend/src/components/content/TalkCard.tsx
      symbol: TalkCard
    - scanner: react
      file: frontend/src/components/content/TopicTags.tsx
    - scanner: typescript
      file: frontend/src/components/content/TopicTags.tsx
      symbol: TopicTags
    - scanner: typescript
      file: frontend/src/components/content/types.ts
  group: Shared UI
description: Reusable pieces for showing talks and appearances
---

Talk cards, appearance rows, language badges, topic tags, resource links, event card viewer and buttons, shared by Home, Talks, a talk page and On stage.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/components/content/ResourceLink.tsx](../../../../../../frontend/src/components/content/ResourceLink.tsx) | [slides-and-video-hosts](../../../../../externals/slides-and-video-hosts.md) | Links slides and videos | HTTPS link |
