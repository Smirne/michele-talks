---
id: '007'
slug: stage-photo-gallery
status: done
done: 2026-12-13
rigor: mvp
created: 2026-12-13
approved: 2026-12-13
---

# Stage photo gallery

## Problem

Each page header has one stage photo, and the On stage photo is a crop with no word on where
or when it was taken. Visitors who want to see the speaker on stage have no way to see more
photos, and the stage photos that already exist sit among promo cards in each appearance's
picture viewer, mixed with badges and announcements.

## Decisions (owner, 2026-12-13)

- The gallery is built from photos listed per appearance in `appearances.yaml`; only photos
  taken on stage count, never badges, promo or announcement cards.
- The On stage header shows the best shot, captioned with the conference and the date.
- Better Software photos are credited to GrUSP. The Devoxx Belgium crop is allowed as long
  as the full photo is linked.
- The work ships in PR #20.
- At most two stage photos per appearance. The gallery starts with Devoxx Belgium 2026 (mic
  shot, Robot Games finalists), Better Software 2026 (open hand, next to the slide), DevFest
  Milano 2026 (two shots), Cloud Day 2026 (on stage with the co-speaker, by Luigi Di
  Stefano), JUG Milano 2026 (at the slide, and the room; by Luigi Di Stefano) and ContainerDay 2026
  (at the GrUSP lectern, cropped with GrUSP's OK).

## User stories

### US-1: Browse the stage photos

As a visitor, I want to open a page's stage photo and step through every stage photo, so
that I can see the speaker at different events.

**Acceptance criteria:**

- AC-1.1: Given a page with a stage photo (Talks, On stage, Contact), when the visitor
  activates the photo (click, or Enter/Space on it), then a modal gallery opens showing that
  same photo, uncropped.
- AC-1.2: Given the gallery is open, then it holds every photo marked `stage: true` in
  `appearances.yaml` from past appearances, newest appearance first, and nothing else.
- AC-1.3: Given the gallery is open, then each photo shows "<event> · <date>" and, when
  known, its credit; Previous/Next move through the photos and wrap around, and the
  position reads "n of total".
- AC-1.4: Given the gallery is open, when the visitor presses Escape or Close, then it
  closes and focus returns to the page photo.
- AC-1.5: The page photo is a button with an accessible name that says it opens the
  gallery; the photo's own alt text is unchanged.

### US-2: Say where the On stage photo was taken

As a visitor, I want the On stage photo to say which conference and date it is from.

**Acceptance criteria:**

- AC-2.1: The header photos on On stage, Talks and Contact name "<event> · <date>" in a
  tooltip, taken from the appearance each belongs to; only the credit line sits under the
  photo. (Amended 2026-12-14, owner's call: the caption under the photo left too much empty
  space in the header. The gallery the photo opens still shows the line.)
- AC-2.2: A cropped page photo links its full, uncropped original in the caption
  ("Full photo").

### US-3: Credit the photos

- AC-3.1: Better Software stage photos are credited to GrUSP; the Cloud Day photo to Luigi
  Di Stefano.
- AC-3.2: Every page photo is one of the gallery's photos (it names an appearance and the
  photo within it); the build's tests fail when it names a photo that is not a stage photo.
- AC-3.3: Content validation refuses more than two `stage: true` photos on one appearance.

## Non-goals

- No photos on each appearance row of On stage (the owner picked the header only).
- No photos beyond the ones chosen above.
- No swipe gestures; Previous/Next buttons and the keyboard are enough for now.

## Open questions

None.
