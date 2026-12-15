---
type: C4 Component
title: Profile
status: stable
groma:
  id: profile-page
  parent: website
  code:
    - scanner: react
      file: frontend/src/features/profile/ProfilePage.tsx
    - scanner: typescript
      file: frontend/src/features/profile/ProfilePage.tsx
    - scanner: react
      file: frontend/src/features/profile/CopyButton.tsx
    - scanner: typescript
      file: frontend/src/features/profile/CopyButton.tsx
      symbol: CopyButton
    - scanner: react
      file: frontend/src/features/profile/Highlighted.tsx
    - scanner: typescript
      file: frontend/src/features/profile/Highlighted.tsx
      symbol: Highlighted
    - scanner: react
      file: frontend/src/features/profile/OrganisersSection.tsx
    - scanner: typescript
      file: frontend/src/features/profile/OrganisersSection.tsx
      symbol: OrganisersSection
    - scanner: typescript
      file: frontend/src/features/profile/index.ts
    - scanner: typescript
      file: frontend/src/features/profile/strings.en.ts
      symbol: profileStrings
  group: Pages
description: Bios and the kit for organisers
---

Short and extended bios in English and Italian with copy buttons, photos to download, and the information organisers usually ask for.
