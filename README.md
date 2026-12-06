# Accessibility Aggregator — Local Events & Venues, Patna

A searchable directory of real local events and venues in Patna where every
listing states its accessibility in plain words — **Available / Not
available / Not recorded** — so people with disabilities and senior citizens
can decide before they travel, not after they arrive.

**NTCC project** · Amity Institute of Information Technology, Amity
University Patna · Pritam Singh & Nikhil Kumar · Supervisor: Dr. Arvind
Kumar Mishra

## Features

- Keyword search (with synonyms like “elevator” / “wheelchair”), venues/events filter, verified-only filter, and sorting — all in the URL, no JavaScript required
- Route-line accessibility filters (step-free entry, ramp, lift, inclusive seating, accessible parking) with live “N recorded” counts; a listing matches only when a feature is recorded **Available**
- Detail pages with a per-feature accessibility panel, verification callout and date, directions link, copy-link/print, related places, and a “Suggest a correction” form
- Password-gated admin panel for maintaining listings and verification metadata
- Honest data by design: unknown stays **Not recorded** until confirmed on site — no invented accessibility facts

## Tech stack

Next.js 15 (React, server components + `/api` route handlers) · Neon
PostgreSQL (optional — a built-in JSON seed dataset of 15 real Patna
listings serves identical pages with zero configuration) · Vercel-ready
deployment · Vitest + Playwright (incl. axe accessibility scans) in CI

## Quick start

```bash
npm install
npm run dev     # http://localhost:3000 — works immediately on seed data, no database needed
npm test        # unit tests
npm run test:e2e  # browser tests incl. axe (builds + serves on :3101)
```

Admin panel (local dev): `/admin/login`, password `admin123`
(production: set `ADMIN_PASSWORD`).

## Deployment & database

Zero-config deploy to Vercel; connecting Neon (`DATABASE_URL`) is optional
for display and required only for persistent admin edits in production.
Step-by-step for both: [`PROJECT.md` §7](PROJECT.md#7-neon-setup-database-5-minutes)
and [`PROJECT.md` §9](PROJECT.md#9-deploy-on-vercel-zero-config).

## Documentation

- [`PROJECT.md`](PROJECT.md) — full project document: architecture, data model, verification rules, API, testing evidence, NTCC report update list
- [`PRODUCT.md`](PRODUCT.md) — product brief (users, principles, constraints)
- [`DESIGN.md`](DESIGN.md) — design system ("Station Wayfinding" board theme)
- [`docs/ERD.md`](docs/ERD.md) — entity–relationship diagram
- `docs/screenshots/` — evidence screenshots (home/detail, desktop/mobile)
- `NTCC_Progress_Report_Local_Event_Accessibility_Aggregator.docx` — NTCC progress report, updated to match this build

## Status

Working app (v0.2.0): 18 unit tests + 10 end-to-end tests passing (axe:
zero serious/critical violations), production build clean. See
`PROJECT.md` §13 for the testing checklist and §15 for the roadmap.
