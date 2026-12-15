---
type: C4 Actor
title: Attendee
status: stable
groma:
  id: attendee
---

Saw a talk or is about to. Looks for the slides and the recording, the talk's abstract, and where Michele speaks next.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [attendee](attendee.md) | [frontend/src/features/history/HistoryPage.tsx](../../frontend/src/features/history/HistoryPage.tsx) | Finds past and upcoming appearances | HTTPS |
| [attendee](attendee.md) | [frontend/src/features/talks/TalkDetailPage.tsx](../../frontend/src/features/talks/TalkDetailPage.tsx) | Reads a talk, its slides and video | HTTPS |
