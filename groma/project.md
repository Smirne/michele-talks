---
type: Groma Project
title: giacobazzi.dev
groma:
  profile: architecture
description: Michele Giacobazzi's speaker website
---

The personal speaker site of Michele Giacobazzi, live at https://giacobazzi.dev. It presents his profile, the talks he offers, every appearance on stage and a way for event organisers to get in touch.

The product is a static site with no runtime backend: content lives as typed YAML in the repository and is turned into prerendered HTML at build time. The repository is a TypeScript monorepo from a template; its backend service is kept building and tested but is not part of the product.
