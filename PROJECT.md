# Local Event & Venue Accessibility Aggregator — Project Document

A searchable directory of local events and venues in Patna where every listing
states its accessibility in plain words — *Available*, *Not available*, or
*Not recorded* — so people with disabilities and senior citizens can decide
before they travel, not after they arrive.

**Status:** Working app (v0.2.0). Public browsing, search with synonyms,
faceted route-line accessibility filters (collapsible on mobile),
verified-only and sorting, closest-match suggestions for empty results,
detail pages with directions, copy/print, jump nav and related listings,
a correction-suggestion form, and a password-gated admin panel are
implemented. Verified by 18 unit tests,
10 Playwright end-to-end tests (including axe accessibility scans with zero
serious/critical violations), and a clean production build; evidence
screenshots are in `docs/screenshots/`. The site runs on a built-in dataset
of 15 real Patna venues/events today, and switches to Neon PostgreSQL
automatically when `DATABASE_URL` is set (setup in §7). Deploys to Vercel
with zero configuration beyond the environment variables in §9.

---

## 1. Origin and team (from the NTCC progress report)

| Particular | Detail |
|---|---|
| Project title | Local Event & Venue Accessibility Aggregator |
| Institution | Amity Institute of Information Technology, Amity University Patna |
| Programme | BCA (NTCC project, session 2023–27) |
| Team | Pritam Singh (105-BCA 111 C), Nikhil Kumar (113-BCA 111 C) |
| Supervisor | Dr. Arvind Kumar Mishra |
| Source document | `NTCC_Progress_Report_Local_Event_Accessibility_Aggregator.docx` |

## 2. Problem and aim

Accessibility information for local events and venues is scattered across
websites or unavailable in any consistent form. Confirming basics — is there a
ramp, a lift, step-free entry, usable seating — takes disproportionate effort,
especially for people with disabilities and senior citizens.

**Aim:** one centralised, searchable web platform where each event/venue
listing carries recorded accessibility details, with honesty about what has
not been verified yet.

## 3. Features implemented (v0.2.0)

| Feature | Where | Notes |
|---|---|---|
| Browse all listings | `/` | Directory-style index of venues and events |
| Keyword search | Hero + sidebar, `?q=` | Matches name, category, locality, address, description |
| Type filter | `?kind=venue\|event` | Venues only / events only |
| Accessibility filters | `?feature=…` (multi-select) | A listing matches only if the feature is recorded **available** — “not recorded” never counts as a match |
| Listing detail | `/listings/[slug]` | Full description, meta grid, per-feature status panel, “before you visit” note, verification line, photo when `photoUrl` is set |
| Verified-only + sorting | `?verified=1`, `?sort=az\|type` | Verified listings first by default; A–Z and venues-first sorts |
| Facet counts + filter chips | Sidebar + results head | Live counts per feature; one-click removal of any active filter |
| Synonym search | `?q=` | “elevator” finds lifts, “wheelchair” finds step-free/seating — aliases only apply when the feature is recorded available |
| Directions + related | Detail page | Google Maps query link (no API key/embed); up to 3 same-locality/category listings |
| Event expiry | Browse/search | Events with a concrete past `eventDate` disappear from results (detail URL still resolves) |
| Suggest a correction | Detail page form → `/api/corrections` | Honeypot-guarded, validated; stored for admin review, never auto-published |
| Admin panel | `/admin` (password-gated) | Add/edit/delete listings, set feature statuses + verification dates, review corrections. Dev password `admin123`; production requires `ADMIN_PASSWORD` |
| Board hero + try chips | `/` top | Dark “station board” hero (Oswald/Public Sans via `next/font`), status legend strip, one-click demo filters (Step-free, Lift, Museums, Events) |
| Route-line filters | Filters panel | Five accessibility stations on a line, checked = yellow node, live “N recorded” counts; collapses behind a toggle on mobile; forms submit to `/#results` |
| Closest matches | Empty state | When filters return 0, places matching a subset of the wanted features are ranked and shown instead of a dead end |
| Detail jump nav + callout | `/listings/[slug]` | Sticky On-this-page links, yellow verification callout, Copy link / Print actions, “N not checked yet” counts on cards |
| SEO | `/sitemap.xml`, `/robots.txt`, JSON-LD | Sitemap/robots from env `NEXT_PUBLIC_SITE_URL`; LocalBusiness/Event structured data on details |
| Honest status words | Everywhere | Available / Not available / Not recorded — always in words, never icon-or-colour alone |
| Empty state | Results area | Explains *why* a filter can return zero and offers a clear action |
| JSON API | `/api/listings`, `/api/listings/[slug]` | Same data layer as the pages; `mode` reports `seed` or `neon` |
| Health check | `/api/health` | Confirms deployment and which data source answered |
| Responsive + accessible UI | All pages | WCAG-oriented: labelled controls, visible focus, keyboard-friendly plain GET forms, no JavaScript required for search |

**Deliberately not included:** user accounts/favourites, reviews/ratings,
booking/payments, map embeds, AI recommendations — each needs trustworthy
verified data first (roadmap in §15).

## 4. Design direction (AI-slop-free by construction)

Direction derived from the product, not from trends:

- **Product:** a directory that tells you what access a place actually has.
- **Character:** calm, exact, a little warm.
- **World:** station wayfinding — ink-green enamel boards, a railway-yellow
  route line, condensed grotesque caps. Filters are stations on the line;
  results are numbered destination rows, not a grid of identical cards.
  (Replaced the original municipal-directory look; see `DESIGN.md`.)
- **Moments:** the “How to read a listing” legend on the board hero and the
  accessibility spec panel on detail pages. Chrome stays quiet so these read.
- **Signature:** the third status, **Not recorded**, used consistently.
  Only this product needs it, and it is what makes “verified” mean something.

Rules enforced in code (`app/globals.css`, `lib/features.js`, `components/`):

- Enamel board palette (`DESIGN.md` is normative): ink-green boards, one route
  yellow accent (`#f2b705`), three text roles per ground.
- No glows, blobs, glassmorphism, or coloured shadows; no gradient text.
- No emoji as icons. One icon set (Lucide), one size/stroke, labels always in words.
- Sentence case, no exclamation marks in interface copy, no hype words,
  no invented claims (“10,000+ users” and friends are banned).
- 4px spacing grid, nested radii (controls 8px, panels 14px), weights 400–600.
- Motion only where it explains (120ms colour transitions); none if the
  user prefers reduced motion.

## 5. Stack — and the adaptation from the report

The NTCC report specifies HTML/CSS/JS + Bootstrap 5, PHP, MySQL, XAMPP.
Vercel — the chosen host — has **no PHP runtime and no MySQL**, so the
runtime layer was adapted while keeping the report's architecture, entities,
workflow (report §5–§7) and screen scope intact:

| Layer | Report (proposed) | This build |
|---|---|---|
| Frontend | HTML5/CSS3/JS + Bootstrap 5 | Next.js (React) server-rendered pages, custom CSS design system, Lucide icons |
| Backend | PHP on XAMPP/Apache | Next.js server components + Route Handlers (`/api/*`) on Vercel |
| Database | MySQL | Neon PostgreSQL (`@neondatabase/serverless`), schema in `db/schema.sql` |
| Local dev | XAMPP | `npm run dev`; database optional (seed fallback) |
| Hosting | Unspecified | Vercel (Git import or CLI, §9) |

Viva/report note: the *logical* client–server design and DFDs are unchanged —
browser → server → database. Only the deployment runtime changed. §14 lists
the exact report sections to revise when updating the docs.

## 6. Architecture

```
Browser
  │  GET /            (search params: q, kind, feature…)
  ▼
Next.js server components ──▶ lib/listings.js ──▶ Neon (if DATABASE_URL set)
  │                              └──────────────▶ lib/seed-data.js (fallback)
  ├── /listings/[slug]  detail page, same data layer
  └── /api/*            JSON views of the same data (+ `mode` field)

NEON_OFF / errors anywhere in the DB call → seed data, page never breaks.
```

Data-source precedence is deliberate: deploy first, connect Neon when ready.
`/api/health` reports `"mode": "neon"` once the database answers, otherwise
`"mode": "seed"`.

## 7. Neon setup (database, ~5 minutes)

1. Create a free project at [neon.tech](https://neon.tech). Keep the project
   in the region closest to your users; Vercel functions reach it over the
   public endpoint, so region does not block the demo.
2. In the Neon console → **SQL Editor**, run all of [`db/schema.sql`](db/schema.sql)
   once (creates the `listings` table).
3. Seed it from this repo:
   - PowerShell: `$env:DATABASE_URL = "postgresql://…"` then `npm run db:seed`
   - Or preview first: `npm run db:seed -- --dry-run`
4. Copy the **pooled** connection string (`…-pooler.…`) — serverless functions
   open short-lived connections, so the pooled endpoint is the right one.
5. Set it as `DATABASE_URL` in Vercel → Project → Settings → Environment
   Variables (Production + Preview), then redeploy. Verify with `/api/health`
   → `"mode": "neon"`.
6. Locally, put the same string in `.env.local` (copy `.env.example`).
   Never commit `.env.local` — it is git-ignored.

## 8. Run locally

```bash
npm install
npm run dev        # http://localhost:3000  (seed data, no DB needed)
npm run build      # production build check
npm run start      # serve the production build
npm test           # 18 unit tests (filtering, validation, admin auth)
npm run test:e2e   # 7 Playwright tests incl. axe scans (builds + serves on :3101)
npm run screenshots  # docs/screenshots/*.png for the NTCC report (server must be running)
```

Admin panel in dev: open `/admin`, password `admin123`. Edits persist to
`data/listings.json` locally (git-ignored), or to Neon when `DATABASE_URL` is set.

Optional: `npm run db:seed -- --dry-run` previews the Neon seed (§7).

Current smoke-test evidence (production build):

- `GET /api/health` → `{"ok":true,"mode":"seed","listings":15,…}`
- `GET /api/listings?feature=lift` → 2 results (Patna Central Mall, P&M Mall)
- `GET /api/listings?feature=ramp` → 0 results (nothing recorded yet — correct, see §10)
- `/listings/bihar-museum` renders the accessibility panel with statuses in words.

## 9. Deploy on Vercel (zero-config)

The repo needs no Vercel configuration file — Next.js is detected automatically.

1. Push this folder to a GitHub repository (ignore `node_modules/`, `.next/` —
   already in `.gitignore`).
2. [vercel.com/new](https://vercel.com/new) → import the repo → **Deploy**.
   Framework preset: Next.js; root directory: `./`; no build overrides.
3. (Optional, for Neon) Project → Settings → Environment Variables →
   add `DATABASE_URL`, then redeploy. Also recommended: `ADMIN_PASSWORD`
   (enables `/admin` in production) and `NEXT_PUBLIC_SITE_URL` (sitemap/SEO).
4. Open `/api/health` on the production URL: `mode` should read `neon`
   after step 3, `seed` before it. Both are valid, working states.
5. CLI alternative: `npx vercel` in this folder, then `npx vercel --prod`.

Notes: Vercel Hobby is free and non-commercial — sufficient for this college
project. First requests after idle can be slow (serverless cold start);
queries here are single indexed selects, so this is a minor effect.

## 10. Data model and dataset

### Table `listings` (Neon, `db/schema.sql`)

`slug` (PK) · `kind` (`venue|event`) · `name` · `category` · `locality` ·
`address` · `description` · `date_label` · `venue_name` · `features` (JSONB) ·
`verified_at` (DATE, nullable) · `source_note` · `photo_url` (nullable) ·
`sort_order`

`features` shape — every key is always one of the three statuses:

```json
{ "stepFreeEntry": "available", "ramp": "not-recorded", "lift": "available",
  "inclusiveSeating": "not-recorded", "accessibleParking": "not-recorded" }
```

This maps the report's entities (Venue, Event, Accessibility_Feature,
Venue_Accessibility — report §6.2) into one listing row with a feature map,
plus the two fields the report's verification promise needs: `verified_at`
and `source_note`.

### Dataset rules (read before editing data)

1. **Real places only.** v0.1.0 ships 12 real Patna venues (Bihar Museum,
   Patna Museum, Sri Krishna Science Centre, Patna Zoo, Eco Park, Buddha
   Smriti Park, Gandhi Maidan, SK Memorial Hall, Takht Sri Patna Sahib,
   Birla Mandir, Patna Central Mall, P&M Mall) and 3 real recurring events
   (Independence Day at Gandhi Maidan, Patna Book Fair, Chhath Puja ghats).
2. **Never invent an accessibility fact.** Mark `available` only where it
   follows from the public layout (a multi-storey mall has lifts; an open
   maidan is ground-level). Everything else stays `not-recorded`.
3. **Verify, then date it.** After an on-site check or venue confirmation,
   update the statuses, write what was confirmed into `source_note`, and set
   `verified_at`. The UI then shows “Verified on \<date\>” instead of
   “Verification pending”.
4. **Events expire.** Re-check `date_label` each season; remove or update
   stale events rather than letting them rot.
5. Photos stay empty (`photo_url: null`) until rights-cleared images exist —
   the UI is designed to look complete without them.

To change data: edit `lib/seed-data.js` for the no-database mode, and/or run
`npm run db:seed` to push the same data into Neon.

## 11. Project structure

```
app/
  layout.jsx            Root layout, metadata, skip link, header/footer
  globals.css           Design tokens + all styles (§4)
  page.jsx              Home: hero search, reading panel, chips/facets + results, explainer
  listings/[slug]/      Detail page: panel, directions, corrections, related, JSON-LD
  admin/                Login, dashboard, new + edit listing pages
  api/listings/         GET list (q/kind/feature/verified/sort) · GET one by slug
  api/corrections/      POST public correction suggestions
  api/admin/            Session login/logout + listing CRUD + corrections review
  api/health/           Deployment + data-mode check
  sitemap.js  robots.js SEO routes
  not-found.jsx
components/
  Header.jsx  Footer.jsx  ListingCard.jsx  SearchFilters.jsx  StatusBadge.jsx
  AdminForm.jsx  LoginForm.jsx  LogoutButton.jsx  CorrectionForm.jsx
lib/
  features.js           Feature catalogue + status words/icons + search aliases
  seed-data.js          15 real Patna listings (§10 rules apply)
  listings.js           Data layer: Neon → local file → seed; filter/sort/facets; CRUD
  corrections.js        Correction store (Neon table or dev JSON file)
  validation.js         Listing/correction payload validation + slugify
  auth.js  admin-guard.js  Admin password + signed session cookie
db/schema.sql           Neon tables: listings (+event_date) and corrections
docs/ERD.md             Mermaid ERD from the actual schema
docs/screenshots/       NTCC evidence screenshots (home/detail, desktop/mobile)
scripts/seed.mjs        `npm run db:seed` — upserts seed data into Neon
scripts/screenshots.mjs `npm run screenshots` — evidence captures via Playwright
tests/  tests/e2e/      Vitest unit tests · Playwright + axe browser tests
.github/workflows/ci.yml  Unit + e2e + build on every push/PR
.env.example            DATABASE_URL / ADMIN_* / NEXT_PUBLIC_SITE_URL template
```

## 12. API reference

| Route | Query | Response |
|---|---|---|
| `GET /api/listings` | `q`, `kind=venue\|event`, `feature` (repeatable), `verified=1`, `sort=az\|type` | `{ mode, count, data: Listing[] }` |
| `GET /api/listings/[slug]` | — | `{ mode, data: Listing }` or `404 { error }` |
| `POST /api/corrections` | JSON body (validated, honeypot-guarded) | `201 { ok }`, `422` validation, `503` storage not configured |
| `GET /api/health` | — | `{ ok, mode, listings, databaseConfigured, adminConfigured, time }` |
| `POST /api/admin/login` · `POST /api/admin/logout` · `GET /api/admin/session` | JSON `{ password }` | Sets/clears the httpOnly `aa_admin` session cookie |
| `GET/POST /api/admin/listings` · `PUT/DELETE /api/admin/listings/[slug]` | Admin session cookie required | Full CRUD with server-side validation; slug immutable on edit |
| `GET/DELETE /api/admin/corrections` | `DELETE ?id=` | Review queue for correction suggestions |

`mode` is `"neon"` when `DATABASE_URL` answered, `"file"` for local dev
admin edits (`data/listings.json`), `"seed"` otherwise.
Public list responses carry `Cache-Control: public, max-age=60`.

## 13. UI accessibility & testing checklist

The product *is* accessibility, so the UI is held to WCAG 2.2 AA basics:

- [x] Every control labelled; status always in words, never colour/icon alone
- [x] Visible focus ring; full keyboard path (forms are native GET — no JS needed)
- [x] Search/filter works with JavaScript disabled; state lives in the URL
- [x] Result count announced (`aria-live`); landmarks and heading order sane
- [x] `prefers-reduced-motion` honoured; base text 17px; 44px+ touch targets
- [x] Automated axe scans (Playwright): home + detail pages, **zero serious/critical** violations (`npm run test:e2e`)
- [x] 18 unit tests + 10 end-to-end tests passing; production build clean
- [x] Evidence screenshots captured: `docs/screenshots/` (home/detail × desktop/mobile)
- [ ] Manual pass still to do: NVDA/VoiceOver run and 200% zoom check
- [ ] Re-run the report §10 table against the live Vercel URL once deployed

## 14. NTCC report — updates to make later (your list)

1. §6.1 Architecture + §8 Stack: replace PHP/XAMPP/MySQL with the §5 mapping;
   keep the DFDs (logical design unchanged).
2. §9 Weekly plan: replace the proposed plan with actual dated weeks.
3. §10 Testing: attach executed results (18 unit + 7 e2e/axe, all passing)
   and the screenshots in `docs/screenshots/` — re-capture from the Vercel URL.
4. §13 gaps: programme designation, enrolment numbers, supervisor
   designation, DFD diagrams (ERD now done: `docs/ERD.md`), guide-signed certificate.
5. Long-term consistency: if PHP is ever required by evaluators, the same
   schema/UI map onto a PHP/MySQL host without redesign — `db/schema.sql`
   is the bridge (JSONB → JSON/MySQL types need minor adaptation).

## 15. Roadmap (post-MVP, in order)

1. **Verify the dataset** (§10 rule 3) — highest value, zero code. The admin
   panel now makes this a one-minute task per venue.
2. **Add rights-cleared photos** via the admin `photo_url` field (rendering,
   optimisation and alt text already in place).
3. **Connect Neon on Vercel** (§7/§9) so admin edits and corrections persist
   in production; set `ADMIN_PASSWORD` + `NEXT_PUBLIC_SITE_URL`.
4. **Accounts** (report §3.1): favourites/shortlists and a “needs step-free”
   default filter — only if needed; public browsing must stay login-free.
5. **Reviews/ratings, notifications, AI recommendations** (report future
   scope §11.1) — deliberately last, only once verification data is trustworthy.

## 16. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `/api/health` shows `"mode": "seed"` after adding `DATABASE_URL` | String not saved for Production/Preview, or not redeployed. Check Vercel env settings, redeploy, re-check. |
| Planted DB but site unchanged | Empty `listings` table → app falls back to seed by design. Run `db/schema.sql`, then `npm run db:seed`. |
| Filter returns 0 results | Correct behaviour when nothing is recorded `available` for it (e.g. ramp today). Record + verify features per §10. |
| `npm run db:seed` says `DATABASE_URL is not set` | Set it inline (`$env:DATABASE_URL = "…"` in PowerShell) — the script intentionally does not read `.env.local`. |
| Admin login says “not configured” | Production needs `ADMIN_PASSWORD` set (Vercel env vars). Local dev defaults to `admin123`. |
| Correction form returns “not being stored” | No `DATABASE_URL` and the server filesystem is read-only (Vercel without Neon). Connect Neon per §7, or run locally where `data/corrections.json` is writable. |
| Lockfile-root warning locally | Harmless; `next.config.mjs` already pins `outputFileTracingRoot`. On Vercel it does not occur. |

---

*Built for the NTCC project at Amity Institute of Information Technology,
Amity University Patna. Accessibility data must be confirmed with the venue
before travelling — “Not recorded” means not checked yet, by design.*
