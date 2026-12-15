---
type: C4 Component
title: Contact
status: stable
groma:
  id: contact-page
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/contact/ContactPage.tsx
    - scanner: typescript
      file: frontend/src/features/contact/ContactPage.tsx
    - scanner: typescript
      file: frontend/src/features/contact/index.ts
    - scanner: typescript
      file: frontend/src/features/contact/strings.en.ts
      symbol: contactStrings
  group: Pages
description: How to invite Michele
---

Email (a mailto link), a call booked in Google Calendar, and profiles elsewhere online.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [frontend/src/features/contact/ContactPage.tsx](../../../../../../frontend/src/features/contact/ContactPage.tsx) | [google-calendar](../../../../../externals/google-calendar.md) | Links to booking | HTTPS link |
