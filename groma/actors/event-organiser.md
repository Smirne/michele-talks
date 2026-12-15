---
type: C4 Actor
title: Event organiser
status: stable
groma:
  id: event-organiser
---

Runs a conference, meetup or company event and is deciding whether to invite Michele. Needs the talks on offer with abstracts and audience, proof of past appearances, bios and photos to publish, and a quick way to get in touch.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [event-organiser](event-organiser.md) | [frontend/src/features/talks/TalksPage.tsx](../../frontend/src/features/talks/TalksPage.tsx) | Browses talks on offer | HTTPS |
| [event-organiser](event-organiser.md) | [frontend/src/features/profile/ProfilePage.tsx](../../frontend/src/features/profile/ProfilePage.tsx) | Copies bios and photos | HTTPS |
| [event-organiser](event-organiser.md) | [frontend/src/features/contact/ContactPage.tsx](../../frontend/src/features/contact/ContactPage.tsx) | Gets in touch | HTTPS |
