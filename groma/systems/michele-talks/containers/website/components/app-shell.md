---
type: C4 Component
title: App shell and routing
status: stable
groma:
  id: app-shell
  parent: website
  code:
    - scanner: react
      file: frontend/src/app/router.tsx
    - scanner: typescript
      file: frontend/src/app/router.tsx
      symbol: createAppRouter
    - scanner: react
      file: frontend/src/main.tsx
    - scanner: typescript
      file: frontend/src/main.tsx
    - scanner: react
      file: frontend/src/App.tsx
    - scanner: typescript
      file: frontend/src/App.tsx
      symbol: App
    - scanner: react
      file: frontend/src/app/Root.tsx
    - scanner: typescript
      file: frontend/src/app/Root.tsx
      symbol: Root
    - scanner: typescript
      file: frontend/src/app/browser-router.ts
      symbol: router
    - scanner: react
      file: frontend/src/app/TalkDetailRoute.tsx
    - scanner: typescript
      file: frontend/src/app/TalkDetailRoute.tsx
      symbol: TalkDetailRoute
    - scanner: typescript
      file: frontend/src/lib/stale-chunk-reload.ts
    - scanner: typescript
      file: frontend/src/config.ts
      symbol: config
  technology: React, TanStack Router
description: Boots the app and maps URLs to pages
---

Starts the React app in the browser over the prerendered markup, registers Vercel Analytics, and defines the routes (Home, Profile, Talks, a talk page, On stage, Contact, Privacy, Not found). Hidden talks resolve to Not found. After a new deploy, a tab still on the old build reloads once when a route chunk is missing.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/vite-plugins/content.ts](../../../../../../frontend/vite-plugins/content.ts) | Reads published content | virtual:content |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/home/HomePage.tsx](../../../../../../frontend/src/features/home/HomePage.tsx) | Routes to Home | TanStack Router, lazy |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/talks/TalksPage.tsx](../../../../../../frontend/src/features/talks/TalksPage.tsx) | Routes to Talks | TanStack Router, lazy |
| [frontend/src/app/TalkDetailRoute.tsx](../../../../../../frontend/src/app/TalkDetailRoute.tsx) | [frontend/src/features/talks/TalkDetailPage.tsx](../../../../../../frontend/src/features/talks/TalkDetailPage.tsx) | Routes to a talk | TanStack Router |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/history/HistoryPage.tsx](../../../../../../frontend/src/features/history/HistoryPage.tsx) | Routes to On stage | TanStack Router, lazy |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/profile/ProfilePage.tsx](../../../../../../frontend/src/features/profile/ProfilePage.tsx) | Routes to Profile | TanStack Router, lazy |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/contact/ContactPage.tsx](../../../../../../frontend/src/features/contact/ContactPage.tsx) | Routes to Contact | TanStack Router, lazy |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/legal/PrivacyPage.tsx](../../../../../../frontend/src/features/legal/PrivacyPage.tsx) | Routes to Privacy | TanStack Router, lazy |
| [frontend/src/app/router.tsx](../../../../../../frontend/src/app/router.tsx) | [frontend/src/features/not-found/NotFoundPage.tsx](../../../../../../frontend/src/features/not-found/NotFoundPage.tsx) | Shows Not found | TanStack Router |
| [frontend/src/app/Root.tsx](../../../../../../frontend/src/app/Root.tsx) | [frontend/src/components/layout/SiteLayout.tsx](../../../../../../frontend/src/components/layout/SiteLayout.tsx) | Frames every page | React |
| [frontend/src/main.tsx](../../../../../../frontend/src/main.tsx) | [vercel](../../../../../externals/vercel.md) | Reports page views | Vercel Analytics |
