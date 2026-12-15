---
type: C4 Component
title: Privacy and legal
status: stable
groma:
  id: privacy-page
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/legal/PrivacyPage.tsx
    - scanner: typescript
      file: frontend/src/features/legal/PrivacyPage.tsx
    - scanner: typescript
      file: frontend/src/features/legal/index.ts
    - scanner: typescript
      file: frontend/src/features/legal/strings.en.ts
      symbol: legalStrings
  group: Pages
description: Legal notice and what is (not) collected
---

States who runs the site and that no visitor data is stored beyond Vercel's anonymous analytics.
