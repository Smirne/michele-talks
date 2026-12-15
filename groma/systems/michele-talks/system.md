---
type: C4 System
title: giacobazzi.dev
status: stable
groma:
  id: michele-talks
description: Speaker website for event organisers and attendees
---

Shows who Michele is, the talks he can give, where he has spoken and where he will speak next, with slides and recordings, and lets organisers invite him by email or by booking a call.

Everything a visitor sees is decided at build time: the owner edits YAML content, a merge to main triggers a Vercel build, and Vercel serves the prerendered pages. Nothing is stored about visitors; there are no forms, accounts or database.
