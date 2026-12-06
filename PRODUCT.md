# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Confirmed (init probe, subagent session): primary user is the NTCC evaluator
(supervisor / examiners for the Amity University Patna BCA NTCC project,
2023–27). Their job in the first minutes: grasp what this is, see the
search → filter → listing-detail flow actually working, and judge that the
accessibility data is honest.
Secondary users (repo-confirmed, PROJECT.md §2): people with disabilities
and senior citizens in Patna deciding whether a venue or event is visitable
before travelling.

## Product Purpose

A searchable directory of real local events and venues in Patna where every
listing states its accessibility in plain words — Available, Not available,
or Not recorded — so a visit can be decided before travel, not after arrival.
Success for evaluators: the live flow proves scope and correctness in one
visit. Success for visitors: a trustworthy yes / no / not-checked answer.

## Positioning

Honesty about the unknown is the mechanism a neighbour cannot copy:
“Not recorded” means not checked yet, never dressed up as available or
absent, and verified facts carry a “Verified on” date. Inventing an
accessibility fact is forbidden (PROJECT.md §10).

## Operating Context

Next.js server-rendered app; plain GET search/filter forms with state in the
URL (`?q=`, `?kind=`, `?feature=`); listing detail at `/listings/[slug]`;
JSON API at `/api/listings`; seed data (15 real Patna listings) with Neon
PostgreSQL fallback when `DATABASE_URL` is set. Supervised student project
team: Pritam Singh, Nikhil Kumar; supervisor Dr. Arvind Kumar Mishra.

## Capabilities and Constraints

Confirmed: browse, keyword search (name/category/locality/address/
description), kind filter (venue/event), multi-select accessibility filters
(match only when recorded Available), detail page with per-feature panel,
“before you visit” source note, verification line, empty state explaining
why a filter can return zero.
Constraints: preserve the honest three statuses in words, never colour or
icon alone (confirmed in init probe). Real places only; mark Available only
where it follows from public layout; everything else stays Not recorded.
Photos stay null until rights-cleared. Accessibility of the UI itself is a
product requirement (WCAG-oriented: labelled controls, visible focus,
keyboard path) — inferred from PROJECT.md §13, not re-confirmed in probe;
undecided: manual NVDA/VoiceOver pass still outstanding (§13 checklist).

## Brand Commitments

Name: Accessibility Aggregator — Local events & venues · Patna. Institution:
Amity Institute of Information Technology, Amity University Patna (footer).
Voice in copy: sentence case, plain words, no hype, no invented claims, no
exclamation marks (PROJECT.md §4 — incumbent copy rules; visual world is
being replaced per confirmed probe answer, copy voice retained).

## Evidence on Hand

15 real listings in `lib/seed-data.js` (12 venues incl. Bihar Museum, Patna
Zoo, Eco Park; 3 events incl. Patna Book Fair, Chhath ghats). Production
build passes; `/api/health` reports seed/neon mode (PROJECT.md §8 smoke
tests). No testimonials, user counts, or photos — future work must not
fabricate them.

## Product Principles

1. Unknown stays unknown — “Not recorded” is a feature, not a gap to hide.
2. Prove it working — the evaluator should run search/filter/detail live,
   not read claims about them.
3. Plain words over chrome — status in words, always.
4. Real Patna, dated verification — no invented accessibility facts.

## Accessibility & Inclusion

UI held to WCAG 2.2 AA basics (PROJECT.md §13): every control labelled,
status never by colour/icon alone, visible focus, 44px+ targets, base text
17px, `prefers-reduced-motion` honoured. Manual screen-reader pass pending.
