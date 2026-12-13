---
spec: 001
status: draft
---

> **Trial artifact, not a live plan.** Written by the architect agent during the 2026-12 rigor
> trial (see [verdict.md](verdict.md)). Spec 001 stays at rigor `mvp`, so this file is kept
> outside `specs/` on purpose: in `specs/001-site-foundation/` it would count as plan drift and
> fail 001's done gate. It is an accurate map of the code at `c2c709f`; it was never approved.


# Plan: Site foundation: content, structure and visual identity

**This is a retro plan.** It was written on 2026-12-14 during `/wellforge:promote` of 001 from
rigor `mvp` to `production`, at revision `c2c709f`. It records the architecture the code
already has. Nothing here is a new design, except where a gap is named and a task is proposed
for it. Spec 001 was built at `mvp` with no plan. Its contracts lived in the
`## Architecture notes` of `tasks.md`. At `production` this file is the contract instead, and
that section has to go (see "Tasks re-sync" at the end).

The current code serves **several specs**. 001 created the content model, the routing, the
shell, the language handling and the first visual identity. Later work (002, 003, 005, 006,
007, and a few commits with no spec) changed much of it. Each section below says what 001
delivered and what has changed since, so a reader can tell which spec a line of code serves.

## Scope and provenance

001 was delivered in `5358df6` (PR #2). The table lists every later change that touched 001's
scope. "No spec" means the commit cites no spec directory.

| Area | 001 delivered | Changed by | State at `c2c709f` |
|---|---|---|---|
| History page | "History" at `/history` (AC-2.1, US-5) | `1c04492` (PR #8, **no spec**; made after 003 closed, recorded in the glossary on 2026-11-20). 005 is the first spec to say "On stage". | "On stage" at `/on-stage`. There is no redirect from `/history`, because the site was not public yet. Internal names still say `history`: `features/history/`, `t('common.nav.history')`, `seo.history`, `STAGE_PHOTOS.history`. |
| Visual identity | Programme Board + D card (AC-1.4); tokens `--mint #E3F1E7`, `--signal #B43A08`; Big Shoulders Display / Public Sans / Space Mono | 004 (spike), then **005** (Sticker Sheet). 005 AC-1.4 removes every Programme Board style. | `src/styles/tokens.css` keeps 001's token *names* with 005's *values*: `--mint` is banana `#ffd93b`, `--signal` is teal `#0b7a72`. Fonts are Dela Gothic One, Figtree and Space Mono. |
| D mascot | D card on Home (T5, AC-1.3 intent) | **003** (D in the footer, on 404 and on every main page), then **005** (D only on Not found, AC-5.3/5.4; the footer gets the WellD logo, AC-5.1) | `components/mascot/` is used by `NotFoundPage` only. |
| Graph placeholder | `GraphPlaceholder`, a labelled empty region (AC-2.4) | **006** (spike `261afcf`, promoted in `2323589`) | The component was deleted. Home's graph slot holds `features/home/stage-record/StageRecord`. |
| Talk schema | `slug, title, summary, abstract[], durationMinutes:int, level, format, languages[], topics[], alsoGivenAs?, hidden` | **002** (duration and level ranges, `quickie`, `coHosts`, `links`, `note`, `offered`); **003** (`featuredRecording`); `92f8ae4` PR #25, no spec (`audience`); `9a6c333` PR #15, no spec (`alsoGivenAs` field **removed**, now derived from appearances' `sessionTitle`) | See Data model. |
| Profile schema | `name, photo, photoAlt, bioShort, bio[], topics[], email, profiles[]` | **003** (`bios.{en,it}.{short,extended}` replaces `bio`; `photoDownload`); **005** (`bookingUrl`, `bioHighlights`); `a4c1a0a` PR #23 / `958a8d3` PR #16, no spec (`homeIntro`, `photoSmall`, `jobTitle`, `worksFor`) | See Data model. |
| Appearance schema | `id, event, date, city?, country?, online, language, talk?, sessionTitle?, note?, eventUrl?, resources?` | **002** (`coHosts`); **005** (`cards`); **006**/`cf378ef` (`facilitation`); **007** (`cards[].stage`, max 2) | See Data model. |
| On stage list | Every appearance, Upcoming then Past | **005** US-4/US-6 (first 5 past rows, then "Show more" or scrolling loads more; easter-egg link at the end); **005**/**007** (header stage photo, gallery) | `features/history/HistoryPage.tsx` |
| Home | Programme Board rows, "On the programme" h1 (T11), "Next" teaser | 003, 005, 006, `3281b80` PR #19, `b93752c` PR #20 (h1 = speaker name + tagline), `a4c1a0a` PR #23 (first-person `homeIntro`) | `features/home/HomePage.tsx`. The teaser rule (3 upcoming, else 3 "Recently") is still 001's. |
| Document title | `"<Page> \| Michele Talks"` (T3) | `c2c709f` PR #27, no spec: site identity is "Michele Giacobazzi". The wordmark stays "Michele Talks". | `"<Page> \| Michele Giacobazzi"`. Home: `"Michele Giacobazzi — talks and speaker profile"`. |
| Prerender, per-page head, JSON-LD, share images | Deferred by 001 ("pre-rendering/SEO") | `958a8d3` PR #16, **no spec** (005 had listed per-page previews as a non-goal needing "a separate piece of work"). The 005 amendment of 2026-12-11 covers only the "launch basics": meta description, share card, icons, robots, sitemap, analytics. Later edits: PR #22, #23, #27. | `vite-plugins/prerender.ts`, `vite-plugins/seo.ts`, `vite-plugins/og-image.ts`, `src/seo/`, `src/prerender/`. **No spec owns this code.** It is described here because 001's routes are served through it. |
| Privacy page, analytics, security headers | none | `6835229` PR #22 (`/privacy`), 005 amendment (Vercel Web Analytics), `a4c1a0a` PR #23 (`vercel.json` headers) | Outside 001's ACs. Described where it touches the route table. |
| Toolchain | Vite 6, Vitest 2 | `1d25226` (Vitest 4), `6ac1bb7` PR #18 (template 1.1.2: Vite 8, Vitest 5, TS 6, ESLint 10) | See AGENTS.md pins. |

## Architecture

### Shape

The product is a static site. There is no runtime backend: `backend/` is template scaffolding,
built and tested but never deployed. Everything runs at build time, and the browser gets
files.

```
frontend/content/{profile,talks,appearances}.yaml + content/media/**
        │
        ▼  vite-plugins/content.ts  (Vite plugin "michele-talks:content")
        │    buildStart: loadContent(dir), which runs even when nothing imports the module (AC-7.2)
        │    load('virtual:content'): loadContent → validateContent (src/content/schema.ts, zod)
        │       → checks asset files exist → reads image sizes → emits an ES module that imports
        │         the photos and cards (so Vite fingerprints them) and default-exports Content
        ▼
virtual:content  (typed via src/vite-env.d.ts as Content)
        │
        ▼  src/app/router.tsx: TanStack Router, code-based tree, lazy page chunks
        │    /talks/$slug beforeLoad: slug ∉ content.talks → notFound()  (unknown OR hidden, AC-4.4)
        ▼
features/<page>/<Page>Page  (wraps <Page>View over virtual:content)
        │   └─ components/{layout,content,profile-photo,stage-photo,mascot,credit}
        ▼
vite build (client)  → dist/index.html + dist/assets/*  (entry chunk + one chunk per page)
        │
        ▼  vite-plugins/prerender.ts closeBundle  (no spec, PR #16)
        │    second Vite build in SSR mode of src/prerender/entry-server.tsx → node_modules/.prerender
        │    for each pageMetas(content, SITE_URL): renderRoute(path) via a memory-history router
        │       → fillTemplate(dist/index.html, renderHead(meta), markup) → dist/<route>.html
        │    for each published talk: renderTalkImage (satori + resvg) → dist/og/talks/<slug>.png
        ▼  vite-plugins/seo.ts generateBundle → dist/sitemap.xml, dist/robots.txt
        │
        ▼  Vercel (frontend/vercel.json): cleanUrls, trailingSlash:false, no SPA rewrite,
        │    unknown path → dist/404.html with HTTP 404, immutable cache on /assets/*, CSP + headers
        ▼  browser: src/main.tsx
             installStaleChunkReload(); inject() (Vercel Analytics);
             router.load().then(() => createRoot(#root).render(<App/>))
             → REPLACES the static markup (no hydration); "upcoming" recomputed at visitor time
```

**Why this shape.** The spec asks for content edited as files with no page code (US-7), a
build that fails with a named error (AC-7.2), no server at runtime (constraints), and
"upcoming" judged at the visitor's date (AC-5.2). A build-time typed module meets the first
three without a runtime fetch, a loading state or an error state. Computing at render meets
the fourth. The prerender layer came later. It adds crawler-visible HTML and real 404s
without changing the SPA, because the browser throws the static markup away and renders the
same routes itself.

### Components

Groma ids in brackets (`groma/`, `c2c709f`). The map is the scaffold-era scan from PR #1 and is
not curated: it has `frontend`, `main`, `frontend-src-app`, `homepage`, `config`,
`vite-config` and `frontend-vitest-config`, and nothing for the content plugin, router,
prerender, SEO or any feature except Home. It also files the backend's components under a
container named `dev`. That gap is reported to the caller; this plan does not edit `groma/`.

| Component | Path | Role | 001 ACs |
|---|---|---|---|
| Content schema and validation | `frontend/src/content/schema.ts` | zod schemas, the `Content` types, `validateContent`, `formatContentError`. Imports are relative because Node loads it too. | AC-7.1, AC-7.2, AC-5.1, AC-4.4 |
| Content plugin [`vite-config`] | `frontend/vite-plugins/content.ts`, wired in `vite.config.ts` and `vitest.config.ts` | Reads the YAML, validates it, checks assets, emits `virtual:content`, and fails both build and dev server | AC-7.1, AC-7.2 |
| Router | `frontend/src/app/router.tsx`, `Root.tsx`, `TalkDetailRoute.tsx`, `browser-router.ts`; `src/App.tsx` [`frontend-src-app`] | Route tree, Not found guard, `createAppRouter({history})` factory (tests and the prerender use memory history) | AC-2.1, AC-2.2, AC-4.4 |
| Entry [`main`] | `frontend/src/main.tsx` | Fonts, global CSS, stale-chunk reload, analytics, `router.load()` before the first render | AC-9.3 (global CSS) |
| Shell | `frontend/src/components/layout/{SiteLayout,MainNav,PageHeader,navigation-tracker}.tsx` | Skip link, landmarks, 5-link nav with `aria-current`, footer (WellD logo link), the single h1, document title, focus to the h1 after navigation | AC-2.1, AC-3.2 (footer link), AC-9.x |
| Content components | `frontend/src/components/content/*` | `LanguageBadge`, `ButtonLink`, `TalkCard`, `AppearanceRow`, `ResourceLink`, `TopicTags` (003), `CardViewer` (005), `format.ts`, `new-tab.ts` | AC-4.1, AC-5.1, AC-5.3–5.7, AC-8.1 |
| Schedule | `frontend/src/lib/schedule.ts` | `isUpcoming`, `splitAppearances`, on the visitor's local date | AC-5.2, AC-5.2b, AC-4.2 |
| i18n | `frontend/src/i18n/{t.ts,en.ts,common.en.ts}` + `features/*/strings.en.ts`, `components/content/strings.en.ts`, `seo/strings.en.ts` | One typed English set, put together from per-owner namespaces | AC-8.2, AC-8.3 |
| Pages [`homepage`] | `frontend/src/features/{home,profile,talks,history,contact,not-found,legal}/` | `<X>View` takes content as props (plus an optional `now`); `<X>Page` wraps it over `virtual:content` | US-2 to US-6 |
| Styles | `frontend/src/styles/{tokens.css,global.css}`, `*.module.css` | CSS custom properties and CSS Modules. No UI kit. Reduced-motion rule. | AC-1.4 (now 005), AC-9.3 |
| Prerender and SEO (no spec) | `frontend/vite-plugins/{prerender,seo,og-image}.ts`, `src/prerender/entry-server.tsx`, `src/seo/{page-meta,strings.en}.ts`, `index.html` markers | Per-route HTML, head tags, JSON-LD, share images, sitemap, robots | serves AC-2.2 (real 404) |
| Hosting config | `frontend/vercel.json` | Clean URLs, cache and security headers | none |
| Unused template | `frontend/src/config.ts` [`config`], `VITE_API_BASE_URL` | Nothing imports it, and it is not in the bundle | none |

### Decisions the code embodies

Each decision lists what was chosen, what was rejected, and why. The decisions that bind
future work are repeated under "ADR candidates".

1. **Content: YAML files, a zod schema and a Vite virtual module that fails the build.**
   *Rejected:* fetching JSON at runtime (it adds loading and error states, and a broken file
   reaches visitors instead of failing the build). *Rejected:* a headless CMS (out of the
   product's scope). *Rejected:* importing JSON or YAML with no schema (AC-7.2 needs named
   errors). *Rejected:* a content-collections framework such as Astro (a framework change for
   three files). *Cost:* every content edit is a commit and a redeploy, which is accepted
   because the owner edits files anyway.
2. **Views take content as props; pages bind `virtual:content`.** Tests render a view from
   fixtures with a fixed `now`. *Rejected:* `vi.mock('virtual:content')` per test (brittle,
   and it hides the real wiring). *Cost:* `App.test.tsx` and some suites run against the
   **real** content, so a content edit can break a unit test. Today that is used on purpose
   ("validates unchanged", "main profiles in the footer").
3. **Router: TanStack Router with a code-based tree and lazy page chunks.** Hidden and
   unknown slugs both throw `notFound()` in `beforeLoad`, so the two cases cannot be told
   apart (AC-4.4). *Rejected:* React Router (TanStack is the stack default). *Rejected:*
   file-based generation (a codegen step for seven routes).
4. **Styling: CSS custom properties and CSS Modules, with no UI kit.** The identity is custom
   (US-1). *Rejected:* Mantine + Tailwind, the react-ts-vite default, because their visual
   defaults are what the owner asked to avoid. It survived the reskin: 005 changed only
   values and modules.
5. **i18n: a hand-rolled typed `t()` over one English set, enforced by
   `react/jsx-no-literals`.** `KeyPath<typeof en>` makes an unknown key a compile error.
   Adding a language means a second dictionary of the same shape. *Rejected:* i18next,
   react-intl or Lingui (a runtime library for a single language. The namespace shape is
   the "readiness" AC-8.3 and the US-8 non-goal ask for).
6. **"Upcoming" is computed at render, on the visitor's local date, never at build time.**
   Today counts as past. *Rejected:* grouping at build time plus scheduled rebuilds (the owner
   amended AC-5.2 against it on 2026-11-19).
7. **Prerender: the browser replaces the static markup and does not hydrate it** (no spec,
   PR #16). *Rejected:* `hydrateRoot`. The prerendered "upcoming" groups are a build-time
   snapshot, so hydrating would mismatch on every page that depends on the date.
   *Rejected:* an SPA rewrite to `index.html` (soft 404s with HTTP 200, and the same head on
   every page). *Rejected:* migrating to a framework (Astro, Next, TanStack Start). *Cost:*
   static markup is a snapshot (see Risks), and React renders the page twice on first load.
8. **Focus and document title belong to `PageHeader`.** The tracker keys on the *document
   title*, not the pathname, so StrictMode re-runs and the old page's last render do not
   count as navigations. There is no focus steal on the first load. *Rejected:* a router-level
   effect on location change (it fires before the lazy page's h1 exists).
9. **Hosting: static files on Vercel with `cleanUrls` and no SPA fallback** (no spec). Every
   valid URL has a file, and everything else gets `404.html` with HTTP 404. *Consequence:* a
   route that is in the router but missing from `pageMetas` gets a 404 status on the
   server, even though the page renders in the browser (see Risks R2).

### Routes

The route list is kept by hand in **four** places: `src/app/router.tsx` (the tree),
`src/seo/page-meta.ts` (`pageMetas`, which decides what is prerendered), `vite-plugins/seo.ts`
(`PAGES`, the sitemap) and `src/components/content/ButtonLink.tsx` (the `InternalTo` union).
They match today (see R2).

| Path | Page (feature) | Static file | Document title | Not found when |
|---|---|---|---|---|
| `/` | `HomePage` (home) | `index.html` | `{name} — talks and speaker profile` | |
| `/profile` | `ProfilePage` (profile) | `profile.html` | `Profile \| {siteName}`; the h1 is the speaker's name | |
| `/talks` | `TalksPage` (talks) | `talks.html` | `Talks \| {siteName}` | |
| `/talks/$slug` | `TalkDetailPage` (talks) | `talks/<slug>.html` for every **published** talk, including `offered: false` | `<talk title> \| {siteName}` | slug is unknown **or** the talk is hidden. No file exists, so the host serves `404.html`. |
| `/on-stage` | `HistoryPage` (history) | `on-stage.html` | `On stage \| {siteName}` | |
| `/contact` | `ContactPage` (contact) | `contact.html` | `Contact \| {siteName}` | |
| `/privacy` | `PrivacyPage` (legal; PR #22, not 001) | `privacy.html` | `Privacy and legal \| {siteName}` | |
| anything else | `NotFoundPage` (root `notFoundComponent`) | `404.html` (`noindex`) | `Page not found \| {siteName}` | |

`siteName` is `t('common.siteName')` = "Michele Giacobazzi". The header wordmark is
`t('common.brand')` = "Michele Talks". `SITE_URL = 'https://michele-talks.vercel.app'` is
hard-coded in `vite.config.ts` and repeated in `e2e/prerender.e2e.ts`.

### Language handling

- `<html lang="en">` is static in `index.html`. All interface text comes from `en` (AC-8.2).
- An Italian item carries `lang="it"`: the whole `AppearanceRow` takes the appearance's
  language, and so does an Italian-only `TalkCard` or abstract. Interface parts inside it
  reset to `lang="en"`: `LanguageBadge`, the `<time>`, the place, resource links and the
  meta line. Each "Also given as" title takes its own `lang`.
- `LanguageBadge` shows the text "EN"/"IT", never colour alone (AC-8.1). `ResourceLink`
  shows "Slides (IT)", sets `hrefLang`, and spells the language out in its `aria-label`.
- Strings: `src/i18n/en.ts` merges the namespaces `common`, `content`, `home`, `profile`,
  `contact`, `talks`, `history`, `legal` and `seo`. Each module belongs to one feature.
  `createT(dict)` is generic over the dictionary, so a second language is `createT(it)`
  plus a way to choose it. Neither exists (a non-goal).
- Content in Italian (`profile.bios.it.*`, Italian titles and abstracts) is **content**, not
  interface text, and is never a dictionary key. The organiser kit (003) offers the Italian
  bios for copying. The toggle labels stay English.

### Head and SEO contract (no spec, PR #16 / #22 / #23 / #27)

`pageMetas(content, siteUrl): PageMeta[]` returns, in order: `/`, `/profile`, `/talks`, one
`/talks/<slug>` per published talk, `/on-stage`, `/contact`, `/privacy`, `/404`.
`renderHead(meta, siteUrl)` writes `<title>`, `description`, and either `canonical` +
`og:url` (indexable) or `robots: noindex` (`/404`). It also writes `og:type`,
`og:site_name`, `og:title`, `og:description`, the `og:image` group (1200×630; each talk has
its own `/og/talks/<slug>.png`, every other page uses `/og-image.png`), `twitter:card`, and
one `application/ld+json` `@graph`. Attribute and title text is escaped, and `<` and `>` in
the JSON-LD become `<` and `>`. JSON-LD per page: Home has `WebSite` + `Person`;
Profile has `ProfilePage`; Talks has an `ItemList` of offered talks; a talk page has
`CreativeWork` + `Person`; On stage has one `Event` per appearance that is not a facilitation,
plus `Person`; Contact has `Person`.

### Layout and visual identity

- `SiteLayout`, in order: a skip link to `#main` (the first focusable element), then
  `header` with the wordmark (a `Link` to `/` with `aria-current` forced off, so only the
  nav's Home link is current) and `MainNav`, then `main#main[tabIndex=-1]`, then `footer`.
  The footer has the name, the role, a link to `https://www.welld.ch` wrapping the white
  WellD logo, the LinkedIn/GitHub/Sessionize links (looked up **by label** in
  `profile.profiles`), and a link to Privacy.
- `MainNav` has five TanStack `Link`s. TanStack sets `aria-current="page"` on the active
  one. Home uses `exact`, and Talks stays current on a talk page. The `nav` has
  `aria-label="Main"`. At 375px the links sit on one row (PR #19). There is no hamburger
  menu (design.md F2).
- `PageHeader` renders the one h1 on every page, with an optional subtitle and image
  (stage photo, 005/007) and `size="compact"` for talk titles (003).
- Tokens live in `tokens.css` on `:root`: colours, three font families, an 8px spacing
  scale, radius, shadow and focus ring. Components contain no hex literals. The OG image
  renderer repeats three hex values, because it runs in Node (`og-image.ts`).
- `global.css` turns off `animation` and `transition` under
  `prefers-reduced-motion: reduce` (AC-9.3).
- Fonts are self-hosted through `@fontsource/*` latin subsets imported in `main.tsx`. There
  is no CDN, and the CSP `font-src 'self'` enforces that.

## Data model

There is no database. The data model is three YAML files in `frontend/content/` plus media
files. **The schema of record is `frontend/src/content/schema.ts`.** The shapes below copy it.
"+NNN" marks a field added after 001.

```ts
// profile.yaml (one object). Paths are relative to frontend/content/.
type RawProfile = {
  name: NonEmpty; photo: NonEmpty /* file must exist */; photoAlt: NonEmpty
  photoSmall?: NonEmpty   // +PR#23  smaller WebP for small slots (see defect D3)
  photoDownload: NonEmpty // +003    must exist AND be a JPEG (pixel size read from the SOF marker)
  bioShort: NonEmpty
  homeIntro?: NonEmpty    // +PR#23  Home intro, first person; bioShort when absent
  bios: { en: { short: Para[]; extended: Para[] }; it: { short: Para[]; extended: Para[] } } // +003, replaces 001's bio[]
  bioHighlights?: NonEmpty[] // +005
  topics: NonEmpty[]      // ≥ 1
  email: Email
  bookingUrl?: HttpUrl    // +005
  profiles: { label: NonEmpty; url: HttpUrl }[]  // may be empty
  jobTitle?: NonEmpty; worksFor?: { name: NonEmpty; url: HttpUrl } // +PR#16/#23, JSON-LD only
}

// talks.yaml (list)
type Talk = {
  slug: Kebab /* unique */; title: NonEmpty; summary: NonEmpty; abstract: Para[] /* ≥ 1 */
  durationMinutes: PosInt | { min: PosInt; max: PosInt }                  // range +002 (min < max)
  level: Level | [Level, Level]                                           // range +002 (ascending)
  format: 'talk' | 'lightning' | 'keynote' | 'workshop' | 'panel' | 'quickie' // quickie +002
  languages: ('en' | 'it')[]  // ≥ 1
  topics: NonEmpty[]
  note?: NonEmpty; coHosts?: NonEmpty[] /* ≥ 1 */; links?: { label: NonEmpty; url: HttpUrl }[] // +002
  featuredRecording?: HttpUrl // +003  must be a video URL of one of THIS talk's appearances
  audience?: NonEmpty         // +PR#25
  hidden: boolean   // default false. Hidden talks are removed from published content (AC-4.4)
  offered: boolean  // default true, +002. false = published, kept out of the Talks list and the Home count
}
// 001's `alsoGivenAs?: {title, language}[]` NO LONGER EXISTS (PR #15). "Also given as" is
// derived from appearances: pickOtherTitles(talk, appearances), using distinct sessionTitle
// values, newest first, in the appearance's language.

// appearances.yaml (list)
type RawAppearance = {
  id: Kebab /* unique */; event: NonEmpty; date: IsoDate /* YYYY-MM-DD, real calendar date */
  city?: NonEmpty; country?: NonEmpty; online: boolean   // rule: online || (city && country)
  language: 'en' | 'it'            // exactly one (AC-5.1)
  talk?: Kebab                     // must name a talk that is NOT hidden
  sessionTitle?: NonEmpty          // the title used at that event
  facilitation?: boolean           // +006/PR#12  On stage lists it; the stage strip and JSON-LD skip it
  note?: NonEmpty; eventUrl?: HttpUrl
  coHosts?: NonEmpty[]             // +002
  cards?: { src: NonEmpty /* file must exist */; alt?: NonEmpty; credit?: Credit; stage?: boolean }[] // +005; stage +007, ≤ 2 per appearance
  resources?: { type: 'slides' | 'video'; url: HttpUrl; language: 'en' | 'it' }[]
}
// NonEmpty = trimmed string, length ≥ 1; Kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// HttpUrl = URL whose protocol is http: or https: (javascript:, ftp: and the like are rejected).
```

**Cross-file rules** (`validateContent`): `slug` and `id` are unique; `appearance.talk`
exists and is not hidden; `talk.featuredRecording` is one of that talk's appearance video
URLs. **Asset rules** (`loadContent`): `photo`, `photoSmall`, `photoDownload` and every
`cards[].src` must exist, and `photoDownload` must be a JPEG.

**What gets published** (`Content`, the type of `virtual:content`): hidden talks are removed.
`profile.photo`, `photoSmall`, `photoDownload.url` and `cards[].url` become fingerprinted
asset URLs. Pixel sizes (`photoSize`, `photoSmallWidth`, `photoDownload.{width,height}`,
`cards[].{width,height}`) are read from JPEG/WebP headers so `<img>` tags get `width` and
`height`.

**Migration approach.** None is needed and none exists. The code that reads the content and
the content itself live in one repo with one consumer. A schema change edits `schema.ts`, the
YAML and the fixtures in one commit, and the build fails until the content conforms. There is
no versioning, on purpose. Invalid-content cases live as fixtures in
`src/content/__fixtures__/`, never in `content/`.

## API contracts

There is **no runtime API**. The site makes no calls to its own server. The only request it
sends is Vercel Analytics' same-origin beacon. The contracts that matter are build-time and
module contracts. These are the shapes the code has now.

**C1. Content validation.**

```ts
type RawContent = { profile: unknown; talks: unknown; appearances: unknown }
type ContentFile = 'profile.yaml' | 'talks.yaml' | 'appearances.yaml'
type ContentError = {
  file: ContentFile
  item: string   // talk slug | appearance id | "profile" | "#<1-based index>" when the key is missing | "(file)"
  field: string  // dotted zod path, e.g. "resources.0.language"; "(item)" for an item-level issue;
                 // "(root)" when the file is missing or not a list; "(yaml)" on a parse error
  message: string
}
type ValidationResult = { ok: true; content: ValidContent } | { ok: false; errors: ContentError[] }
validateContent(raw: RawContent): ValidationResult   // reports EVERY schema and cross-file error, not just the first
```

**C2. Build failure** (AC-7.2). `loadContent(dir)` throws `ContentValidationError`, which has
`errors: ContentError[]` and this message:

```
Invalid content (<n> problem[s]):
  - <file> › <item> › <field>: <message>
```

The checks run in stages, and each stage throws on its own: file presence and YAML parse, then
the schema and cross-file rules (all errors together), then `photo`, then `photoDownload`
(missing or not a JPEG), then `photoSmall`, then the cards (all missing cards together). The
plugin calls it in `buildStart`, so `vite build` and `vite` (dev) fail even when nothing has
imported the module yet.

**C3. `virtual:content`.** `export default content: Content`, where
`Content = { profile: Profile; talks: Talk[]; appearances: Appearance[] }` (published, with
asset URLs resolved, as above). It is declared in `src/vite-env.d.ts`.

**C4. Routes and HTTP behaviour on Vercel.** See the route table. A valid route is served
from its prerendered file with HTTP 200. A missing route, or a hidden or unknown talk slug,
gets `404.html` with HTTP 404. `/foo/` redirects to `/foo` (`trailingSlash: false`).
`/assets/*` is cached `public, max-age=31536000, immutable`. Every response carries a CSP
(`default-src 'self'`; `script-src 'self' https://vercel.live`; …; `frame-ancestors 'none'`),
plus `nosniff`, `strict-origin-when-cross-origin` and a `Permissions-Policy` that turns off
camera, microphone and geolocation.

**C5. Build output** (`dist/`): `index.html`, `<route>.html`, `talks/<slug>.html`,
`404.html`, `og/talks/<slug>.png` (1200×630 PNG), `sitemap.xml` (`PAGES` plus every published
talk, `lastmod` = date of the commit being built), `robots.txt`, `assets/*` (hashed), and the
`public/` icons and `og-image.png`. `index.html` must contain
`<!-- page-head --> … <!-- /page-head -->` and `<div id="root"></div>`, or the prerender
refuses to run (`fillTemplate` throws).

**C6. View contracts** (what tests and pages depend on):

```ts
HomeView({ now?: Date; content?: Content })
TalksView({ talks: readonly Talk[] })                    // shows offered talks only
TalkDetailView({ talk: Talk; appearances: readonly Appearance[]; now?: Date; email?: string })
HistoryView({ appearances: readonly Appearance[]; talks: readonly Talk[]; now?: Date })
ProfileView({ profile: Profile }); ContactView({ profile: Profile }); NotFoundPage()
AppearanceRow({ appearance: Appearance; talkTitle?: string; linkTalk?: boolean /* default true */ }) // renders an <li>
```

**C7. Schedule.** `isUpcoming(dateIso: string, now = new Date()): boolean` is true when the
date is after the visitor's local today (YYYY-MM-DD string compare).
`splitAppearances<T extends {date: string}>(list, now?) → { upcoming: T[] /* soonest first */; past: T[] /* newest first */ }`.
It does not mutate its input.

**C8. i18n.** `t(key: TranslationKey, vars?: Readonly<Record<string, string | number>>): string`.
An unknown key is a compile error (and throws at runtime if a cast forces one through). An
unknown `{placeholder}` stays visible. Variables are substituted through a replacer
function, so `$` patterns in the values are safe.

## Test strategy

### Levels, and where each runs

| Level | Tooling | Where it runs at `c2c709f` | At `production` |
|---|---|---|---|
| Unit / component | Vitest 5 + Testing Library, jsdom; views rendered from fixtures with a fixed `now`, `App.test.tsx` against the real content | CI (`quality.yml` → `quality-node.yml@gates-v23`), local `mise run frontend:test` | Blocking. 80% line coverage is enforced, **but coverage only counts `src/**`**: `vitest.config.ts` `coverage.include` leaves out `vite-plugins/**` (content plugin, prerender, SEO), although their tests run (see R7) |
| Structural a11y | `vitest-axe` on every route (`App.test.tsx`), card dialog, gallery, privacy | CI | Blocking. jsdom cannot check contrast. |
| Lint (AC-8.3) | ESLint `strictTypeChecked` + `react/jsx-no-literals` on `src/**/*.tsx` (tests excluded), `--max-warnings 0` | CI | Blocking |
| Typecheck | `tsc -b` (app and node configs) | CI | Blocking |
| Build (AC-7.2 live) | `tsc -b && vite build`, which validates the real content and prerenders | CI, Vercel | Blocking |
| Browser e2e | Playwright (Chromium) against `vite preview` on port 4179: `site`, `sweep`, `prerender`, `organiser-feedback`, `sticker-sheet`, `stage-strip`, `stage-gallery` | **Local only** (`mise run frontend:e2e`). Not in CI, as 001 deferred. | Should be blocking. Proposed task T12. |
| Mutation | `quality-mutation.yml` | CI, advisory | Blocking on changed lines at the central threshold |

### AC → test mapping (all 32 ACs of spec 001)

| AC | Level | What proves it now (file › test) | Notes |
|---|---|---|---|
| AC-1.1 | process | `sketches/01…05-*.html`, design.md F1 | Design-stage artifact. It cannot be automated, by its nature. |
| AC-1.2 | process | design.md "Comparison (AC-1.2)" | Same as AC-1.1. |
| AC-1.3 | process | Sketches 1, 2, 4 and 5 show D; sketch 3 shows the WellD icon | The AC is about the sketches, so it still holds. The Home D card it inspired was removed by 005 (AC-5.4). The current WellD link is tested in `layout.test.tsx` › "WellD logo inside the WellD link". |
| AC-1.4 | process + unit | design.md "Chosen direction" | **Superseded for the live site by 005.** `styles.test.ts` now asserts 005's palette, not 001's. |
| AC-1.5 | process (owner) | design.md: confirmed 2026-11-20 on the PR #2 preview | Historical. The current look is 005's AC-1.x. |
| AC-2.1 | unit + e2e | `App.test.tsx` › "renders %s … five nav links" (7 routes), "marks exactly one nav link as the current page"; `site.e2e.ts` › reflow (5 links visible) | "History" means On stage at `/on-stage` (glossary). The spec text is stale (amendment A1). |
| AC-2.2 | unit + e2e | `App.test.tsx` › "renders Not found with a link to Home" (`/nowhere`, `/talks/does-not-exist`, `/profile/extra`); `NotFoundPage.test.tsx`; `site.e2e.ts` 404 route | Vercel's **HTTP 404** (`404.html`) is not tested: `vite preview` serves `index.html` for unknown paths (gap G4). |
| AC-2.3 | unit + e2e | `HomePage.test.tsx` › "contact path", "primary call to action to the talks page"; `site.e2e.ts` › "Home: Contact path ends within the fold" (1280×800) | Talks is reachable without scrolling through the header nav link, which is always in the fold. Home's own Talks button moved below the fold under 005 AC-2.1. e2e is local only. |
| AC-2.4 | unit | `HomePage.test.tsx` › "shows the stage record in the graph slot" | 006 filled the reserved area with the real stage strip, so the "marked area" is now the feature itself. |
| AC-3.1 | unit | `ProfilePage.test.tsx` (name h1, photo with content alt and aspect, every extended English bio paragraph, every topic); `vite-plugins/content.test.ts` › "validates unchanged" | The bio source is `bios.en.extended` (003). |
| AC-3.2 | unit | The extended bio names WellD (content); `App.test.tsx` › "the footer has a WellD link"; `layout.test.tsx` | Profile's own closing WellD sentence was removed in PR #23, so the **link** is now the footer's, which appears on Profile. That meets the literal AC; the owner should know. |
| AC-4.1 | unit | `talks.test.tsx` › "lists every talk with title link, summary, duration, level, format and badges", "leaves a no-longer-offered talk out"; `content.test.tsx` › TalkCard | 002 narrowed "listed" to offered talks. |
| AC-4.2 | unit | `talks.test.tsx` › "full abstract, and both appearance groups", "only the groups that have entries" | |
| AC-4.3 | unit | `talks.test.tsx` › "'Also given as' collapsed: the titles given at events, newest first, absent when none" | Derived from appearances since PR #15, inside a collapsed `<details>`. |
| AC-4.4 | unit + plugin + e2e | `validate.test.ts` › "drops hidden talks", "rejects an appearance whose talk is hidden"; `content.test.ts` › "omits hidden talks"; `page-meta.test.ts` (no page for a hidden talk); `site.e2e.ts` › "hidden talk address renders Page not found" | No automated check that hidden slugs and titles are missing from `dist/`. QE checked once with grep (gap G3). |
| AC-5.1 | unit | `history.test.tsx` › "event, `<time>` date, place or Online, and one language badge"; `validate.test.ts` (one `language` per appearance) | Under 005 the first render shows 5 past rows, and the rest load on scroll or "Show more" (`history.test.tsx` › progressive loading). "Every appearance listed" holds once they are loaded. |
| AC-5.2 | unit | `schedule.test.ts` (today is not upcoming, tomorrow is, local date not UTC, ordering); `history.test.tsx` › "Upcoming above Past" with a fixed `now` | The prerendered HTML is a build-time snapshot until JS replaces it (R1). |
| AC-5.2b | unit | `history.test.tsx` › "no Upcoming heading when nothing is upcoming"; `schedule.test.ts` › empty upcoming | |
| AC-5.3 | unit | `content.test.tsx` › ResourceLink "labelled with type and language"; `history.test.tsx` › "labels resources by type and language" | |
| AC-5.4 | unit + e2e | `history.test.tsx` › "links an appearance with a talk to its detail"; `site.e2e.ts` › Voxxed 2015 row opens its talk page | |
| AC-5.5 | unit | `content.test.tsx` › "shows the title used at the event, linking to the catalogue talk" | **Reading:** the session title *is* the link text, rather than shown next to a link with the catalogue title (PR #15). See amendment A4. |
| AC-5.6 | unit | `content.test.tsx` › "shows the note and the event page link…"; `history.test.tsx` | |
| AC-5.7 | unit | Same as AC-5.6 (the event page opens in a new tab and says so, 005) | |
| AC-6.1 | unit | `ContactPage.test.tsx` (mailto with the address as text, one link per profile) | 005 added the email button and the booking box. |
| AC-7.1 | unit (indirect) | `content.test.ts` › "validates unchanged"; every page is a props-driven view tested with fixtures | **Gap G1:** no test adds an item to the content and checks that it renders. |
| AC-7.2 | unit + plugin + CI build | `validate.test.ts` (missing field, unknown language including nested, malformed date ×3, unknown talk, duplicate slug or id, place rule, hidden talk, malformed `eventUrl` ×3, every error at once); `content.test.ts` › "fails the build at start … even if nothing imports it", asset cases | Locally, `mise run frontend:build` can **skip** the build, and with it this check (defect D1). |
| AC-8.1 | unit | `content.test.tsx` › LanguageBadge, TalkCard (Italian-only `lang="it"`), AppearanceRow (`lang="it"` row); `talks.test.tsx`; `history.test.tsx` | |
| AC-8.2 | lint + manual | By construction: one `en` set and the lint rule. QE walked every page in a browser. | No test asserts "English only". It holds because `en` is the only dictionary. |
| AC-8.3 | unit (lint) + CI lint | `i18n/lint.test.ts` (ESLint API flags a JSX literal, ignores tests); `t.test.ts` (unknown key is a compile error) | **Gap G5:** `ignoreProps: true` means string literals in props (`aria-label="…"`, `alt="…"`) are not linted. A grep finds none today. |
| AC-9.1 | e2e (local only) | `site.e2e.ts` › "reflow at 375x812" (10 routes); `sweep.e2e.ts` (375 and 1280, 10 routes, plus the expanded On stage and the open card dialog) | Not in CI (gap G2). |
| AC-9.2 | e2e (local only) + unit (structural) | `site.e2e.ts` › axe `wcag2a/2aa/21a/21aa`, zero violations on 10 routes; `sweep.e2e.ts` › colour contrast; `App.test.tsx` › vitest-axe on 7 routes | Contrast is checked only in a real browser, which means locally (G2). |
| AC-9.3 | unit + e2e (local) | `styles.test.ts` › "disables animation and transitions under prefers-reduced-motion"; `site.e2e.ts` › "has no running animations" (10 routes) | |

**Mapping result: 32 of 32 ACs mapped.** 5 are process-only (US-1, which cannot be automated)
and 27 have automated evidence. None is unmappable. Two ACs map only through the glossary or a
reading (AC-2.1 "History", AC-5.5), and amendments are proposed for both. Gaps that weaken the
evidence at `production`:

- **G1 (AC-7.1):** no end-to-end proof that "add to the files, rebuild, it appears". Proposed
  test: point `loadContent` at a fixture directory with one extra talk and one extra
  appearance, render `TalksView`, `TalkDetailView` and `HistoryView` from the result, and
  assert both new items appear. That is a plugin-level integration test with no mocks. → T17.
  (An uncommitted `frontend/src/content/content-to-pages.test.tsx` showed up in the worktree
  while this plan was being written. Another agent is probably filling this gap. This plan
  does not rely on it.)
- **G2 (AC-9.1, AC-9.2, AC-9.3, AC-2.3, AC-4.4 e2e):** Playwright does not run in CI. → T12.
- **G3 (AC-4.4):** no test checks the build output for hidden slugs and titles. Proposed:
  after `vite build`, a Node test (or a Playwright `request` check) asserts that no file in
  `dist/` contains a hidden talk's slug or title. → T18.
- **G4 (AC-2.2):** the host's 404 status, clean URLs and headers are never tested, because
  `vite preview` behaves differently from Vercel. → T14.
- **G5 (AC-8.3):** the props loophole. Proposed: an ESLint `no-restricted-syntax` rule on
  `JSXAttribute[name.name=/^(aria-label|alt|title|placeholder)$/] > Literal` in
  `src/**/*.tsx`. This is narrower than `noAttributeStrings`, which would also flag `to`,
  `rel`, `lang` and `type`. → T19.

## Risks

| # | Risk | Impact | Mitigation / early check |
|---|---|---|---|
| R1 | Prerendered markup is a **build-time snapshot**: Upcoming/Past grouping, the Home teaser, the stage strip window, and only the first 5 past rows on On stage. | Crawlers and link previewers that run no JS see grouping as of the last deploy. JS visitors are not affected (AC-5.2 holds). | Every content change is a commit and a redeploy. If an upcoming date passes with no deploy, add a daily Vercel deploy hook (cron). `prerender.e2e.ts` covers the no-JS path. The JSON-LD lists every non-facilitated event, whatever the paging. |
| R2 | The route list is kept by hand in four places (`router.tsx`, `pageMetas`, `seo.ts` `PAGES`, `ButtonLink` `InternalTo`). | A route in the router but missing from `pageMetas` is not prerendered. On Vercel it gets `404.html` **with HTTP 404**, the browser then renders the real page, and search engines drop it. A route missing from `PAGES` is left out of the sitemap. | Proposed T13: a unit test that collects the router's static paths and asserts they equal `pageMetas` paths minus `/talks/*` and `/404`, and equal `PAGES`. `InternalTo` is already checked by TanStack's typed `to`. |
| R3 | e2e is local only (G2), so a11y, reflow, motion, the fold and the hidden-talk 404 can regress on a green CI. | AC-9.x evidence at `production` depends on someone running `mise run frontend:e2e`. | Proposed T12: a project-local CI job in `.github/workflows/quality.yml` (Playwright Chromium, `mise run frontend:e2e`). Early check: run it once on this promotion's revision. |
| R4 | Hosting behaviour is untested (G4): `cleanUrls`, the `404.html` status, CSP and cache headers. `vite preview` is not Vercel. | A CSP change, or a new inline script or third-party origin, can break production with no test failing. A clean-URL regression can turn valid pages into 404s. | Proposed T14: a smoke check against the Vercel preview URL of each PR. `/`, `/talks/<slug>` and `/on-stage` must return 200; `/no-such-page` and a hidden slug must return 404; the CSP header must be present; the page must log no CSP violations. |
| R5 | `mise` task `sources` are incomplete (defect D1). | A content-only, CSS-only or plugin-only edit followed by `mise run build` / `test` / `lint` reports "sources up-to-date, skipping". The local workflow behind AC-7.1 and AC-7.2 silently does nothing. | Proposed T15. CI and Vercel start from fresh state and run `pnpm` directly, so production is not affected. |
| R6 | `SITE_URL` is hard-coded in `vite.config.ts` and repeated in `e2e/prerender.e2e.ts`. | Moving to a custom domain needs both edits. If one is missed, canonical URLs and share images point at the old host. | Make one constant the source, imported by both, when the domain changes. The e2e test fails loudly if only one is edited. |
| R7 | Coverage leaves out `vite-plugins/**`. | The production 80% floor does not see the code that validates content and prerenders. A regression there lowers no number. | Add `vite-plugins/**/*.ts` (minus tests) to `coverage.include` and measure. At 001 QE time, `content.ts` was 80.59%. → T20. |
| R8 | Token names describe the retired palette (`--mint` is banana yellow, `--signal` is teal). | Misleading for whoever edits styles next. 005's AC-1.4 intent ("no Programme Board styles") is met in value, not in name. | A cosmetic rename (`--paper`, `--accent`) in a style-only change. Low priority. |
| R9 | Unit suites depend on the **real** content (`App.test.tsx` first talk, footer labels, "validates unchanged"). | A legitimate content edit, such as renaming the "Sessionize" label, fails CI. | Deliberate: these tests are the guard that keeps code-content couplings like `FOOTER_PROFILES` honest. Keep them, and name the coupling in the test titles (already done for the footer). |
| R10 | `/history` was renamed with no redirect, and spec 001's text still says History (amendment A1). | Old links (PR #2 previews, early shares) get 404. Readers of spec 001 look for a page that no longer exists. | Low. The site was not public at the rename. Add a `redirects` entry in `vercel.json` if any `/history` traffic shows up in analytics. |
| R11 | Replacing the markup rather than hydrating it renders twice and discards the static DOM. | If a visitor scrolls, tabs or starts selecting text before JS loads, focus and selection are lost when React replaces the DOM. A few hundred ms of extra main-thread work. | `prerender.e2e.ts` › "takes over … without blanking it or erroring". Accept it. Revisit only if hydration becomes possible, which would need visitor-time content to be client-only islands. |

### Known defects found during the retro (not fixed; code changes are out of this plan's scope)

- **D1. Incomplete `sources` in `frontend/mise.toml`**: lines 19–20 (`build`), 26 (`lint`),
  44 (`typecheck`), 50 (`test`). They list only `src/**/*.{ts,tsx}`, plus `index.html` and
  `vite.config.ts` for build. They leave out `content/**`, `vite-plugins/**`,
  `src/**/*.css`, `public/**`, `e2e/**`, `eslint.config.js`, `tsconfig*.json` and
  `package.json`. This was checked with mise 2026.12.6 on a scratch project: a task with
  `sources` is skipped as "sources up-to-date" when only an unlisted file changed, **even
  with no `outputs`**. Severity: medium for the local workflow, none for production. → T15.
- **D2. Absolute build-machine paths ship in the client bundle.**
  `vite-plugins/content.ts:156` (`cards[].url = path.join(dir, src)`), `:166`
  (`photoDownload.url = downloadPath`) and `:170` (`photoSmall = smallPath`) are written
  out whole by `:203` (`const content = ${JSON.stringify(content)}`), and `:195` uses the
  same paths as `cardUrls` keys. At runtime the fields are overwritten with fingerprinted
  URLs, but the literal ships anyway. The local `dist/assets/index-*.js` holds 62 copies
  of the OS user's home path. On Vercel the prefix would be the build machine's checkout
  directory instead. Severity: low (information disclosure and dead bytes). → T16: emit
  content-relative keys, or strip the path fields before serializing.
- **D3. A `photoSmall` that is not JPEG or WebP breaks the build with the wrong error.**
  When `readImageSize` returns `undefined`, `content.ts:164–171` keeps the *relative* YAML
  path in `profile.photoSmall`, and `:199–201` emits `import photoSmall from "media/x.png"`.
  That is a bare specifier, which Vite cannot resolve, so the build fails with a resolver
  error instead of `profile.yaml › profile › photoSmall: …`. This was reproduced on a
  scratch fixture by calling the plugin's `load`; the full build was not run. Severity: low
  (an edge case; AC-7.2's "names the item and field" is not met for it). → T16.
- **D4. `fillTemplate` passes the rendered markup as a `String.replace` replacement
  string** (`vite-plugins/prerender.ts:33–36`). The patterns `$$`, `$&`, `` $` `` and `$'` are
  special there, and React's escaping leaves `$` alone. A talk title, abstract or note
  containing `` $` `` would put the whole template before the root (the `<head>`) inside the
  body of the static HTML, `$&` would insert a nested `<div id="root"></div>`, and `$$`
  would collapse to `$`. No current content contains `$`, so this is latent, and JS
  visitors never see it because the app replaces the markup. Crawlers and link previewers
  would see the corrupt HTML. Severity: low–medium. → T16: use a replacer function
  `() => …` or slice concatenation, plus a unit test whose markup contains a backtick after a dollar sign.
- Outside 001's scope (005), low: the easter-egg link (`HistoryPage.tsx:121`) opens a new tab
  without the "(opens in a new tab)" label that every other new-tab link carries.

## Security

**Security-sensitive: YES (low risk). The standard-tier `owasp-reviewer` pass is enough;
frontier escalation is not needed.**

Why YES, after checking the trigger list. There is no auth, no upload, no payment, no
regulated data and no backend. But:

- **Personal data.** The site publishes its owner's personal data on purpose: email, portrait,
  employer, booking link. It also counts visitors through Vercel Web Analytics (cookieless,
  disclosed on `/privacy`).
- **Outbound and third-party code.** `@vercel/analytics` is injected on every page, and the
  CSP allows `https://vercel.live`.
- **Generated HTML from content.** The prerender writes content into `<head>` attributes and
  inline JSON-LD. That is a markup-injection surface, even though the content is owned by the
  repo.

001's QE report said no review was needed. That was before PR #16, #22 and #23 added these
surfaces.

Surfaces to review:

1. `frontend/vercel.json` CSP and headers (`script-src` and `connect-src` allowances for
   `vercel.live` and `wss://ws-us3.pusher.com`, `style-src 'unsafe-inline'`).
2. `src/seo/page-meta.ts` `renderHead`, `escapeHtml` and `scriptJson`, and
   `vite-plugins/prerender.ts` `fillTemplate` (D4).
3. `src/content/schema.ts` `httpUrl`, the only gate in front of every content-supplied
   `href`. It rejects `javascript:`.
4. `vite-plugins/content.ts` serialization (D2).
5. `src/main.tsx` analytics injection and `src/lib/stale-chunk-reload.ts` (reload-loop guard).
6. External links (`new-tab.ts`, `rel="noopener noreferrer"`).
7. Dependency audit of the build-only toolchain (`satori`, `@resvg/resvg-js`, `yaml`).

## ADR candidates

There is no `docs/adr/` yet. Each entry is one decision, with what it rejected and the path
it is expected to land at. All are retro ADRs. The Architecture section above refers to them
by number.

1. **Build-time typed content: YAML + zod + a `virtual:content` Vite module that fails the
   build.** *Rejected:* runtime JSON fetch; headless CMS; unvalidated JSON/YAML import;
   Astro-style content collections. Its consequence is the view/page split (Decision 2),
   which belongs in the same ADR. → `docs/adr/20261214-build-time-yaml-content-module.md`
   (Decision 1).
2. **Custom CSS tokens + CSS Modules, no UI kit.** *Rejected:* Mantine + Tailwind, the
   react-ts-vite stack default. This was already flagged as an ADR candidate in 001's
   tasks.md. → `docs/adr/20261214-css-tokens-and-modules-no-ui-kit.md` (Decision 4).
3. **TanStack Router with a code-based tree, lazy pages, and Not found for hidden and
   unknown slugs in `beforeLoad`.** *Rejected:* React Router; file-based route generation.
   → `docs/adr/20261214-tanstack-router-code-based-tree.md` (Decision 3).
4. **A hand-rolled typed `t()` over per-feature English modules, with JSX literals forbidden
   by lint.** *Rejected:* i18next, react-intl, Lingui. →
   `docs/adr/20261214-typed-t-and-jsx-no-literals.md` (Decision 5).
5. **"Upcoming" is computed at render, on the visitor's local date.** *Rejected:* grouping at
   build time plus scheduled rebuilds. This constrains every future date-dependent feature
   (the stage strip in 006 already follows it). →
   `docs/adr/20261214-upcoming-at-render-time.md` (Decision 6).
6. **Build-time prerender through a custom Vite plugin. The browser replaces the static
   markup and does not hydrate it.** *Rejected:* `hydrateRoot` (mismatches on date-dependent
   content); SPA rewrite fallback (soft 404s, one head for every page); a framework
   migration (Astro, Next, TanStack Start, vite-plugin-ssg). No spec owns this. Writing the
   ADR is also how the decision gets an owner. →
   `docs/adr/20261214-build-time-prerender-replace-not-hydrate.md` (Decision 7).
7. **Static hosting on Vercel: `cleanUrls`, no SPA fallback, real 404s, security headers in
   `vercel.json`.** *Rejected:* an SPA rewrite to `index.html`; a CSP in a `<meta>` tag
   (cannot set `frame-ancestors`); GitHub Pages or Netlify (the owner's preview flow is on
   Vercel). Outside 001's ACs. Listed because the route-to-file contract (C4/C5) depends on
   it. → `docs/adr/20261214-vercel-static-hosting-clean-urls.md` (Decision 9).

**Not ADR candidates:** Decision 8 (focus and title in `PageHeader`) is local to one component
and is already recorded in `decisions.md` (T1–T3). Rejecting a route-level effect does not
constrain other modules.

## Spec amendments proposed (not applied; the owner decides)

None of these blocks the plan. Every AC maps as it stands.

- **A1** (US-2 AC-2.1, US-5 title and AC-5.1–5.2b): "History" → "On stage", page `/on-stage`.
  This was decided on 2026-11-20 and recorded in the glossary, but never written into 001.
- **A2** (US-1 AC-1.4/1.5): note that 005 superseded the live visual direction. AC-1.4 and
  AC-1.5 stay as historical process ACs.
- **A3** (AC-2.4): note that 006 replaced the reserved area with the stage strip.
- **A4** (AC-5.5, AC-4.3): record the current reading. On a row, the session title is the link
  to the catalogue talk. "Also given as" is derived from appearances' session titles, not
  from a talk field.
- **A5**: give prerender, per-page head, share images and hosting headers an owning spec
  (or an amendment to 005, which already owns the "launch basics"). Today they have none.

## Tasks re-sync (for `/wellforge:tasks 001`)

- Remove `## Architecture notes`. At `production` this file is the contract, and a second
  copy drifts from it.
- Give the closing task its fixed shape. Keep T10 (owner review, AC-1.5, checked) as it is,
  and add `T21: All gates green (production), spec status → done — refs: all ACs`, with
  `touch: specs/001-site-foundation/*`.
- Annotate checked tasks whose facts were superseded. Do not uncheck or rewrite them:
  `/history` is now `/on-stage` (T3, T8, T9); the Programme Board tokens, fonts and D card
  were replaced by 005 (T1, T5); `GraphPlaceholder` was replaced by 006 (T5); `alsoGivenAs`
  is now derived and `bio` is now `bios` (T2, T7); the h1 "On the programme" was replaced in
  PR #20 (T11); the title suffix "Michele Talks" is now "Michele Giacobazzi" after PR #27
  (T3, T11); T9 also touched the root `mise.toml`.
- Add tasks: T12 (e2e in CI, G2/R3), T13 (route-list consistency test, R2), T14 (Vercel
  preview smoke check, G4/R4), T15 (mise `sources`, D1), T16 (content and prerender plugin
  defects D2–D4), T17 (AC-7.1 integration test, G1), T18 (no hidden content in `dist/`, G3),
  T19 (lint string literals in a11y props, G5), T20 (coverage includes `vite-plugins/**`, R7).
