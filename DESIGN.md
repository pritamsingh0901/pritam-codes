---
name: Accessibility Aggregator — Patna
description: Station-wayfinding design system for a Patna accessibility directory.
colors:
  board: "#0c2b23"
  board-2: "#123a30"
  route: "#f2b705"
  accent: "#0b5c46"
  enamel: "#f2f3ee"
  surface: "#ffffff"
  ink: "#16211d"
  ink-secondary: "#3f5248"
  ink-muted: "#5a6d62"
  board-ink: "#f4f7f2"
  board-secondary: "#c3d4ca"
  ok: "#125c36"
  ok-bg: "#dfeee2"
  no: "#84311f"
  no-bg: "#f6e7de"
  unknown: "#4a5a4f"
  unknown-bg: "#e9ede4"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(40px, 6vw, 68px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "0.03em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "29px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "0.02em"
  body:
    fontFamily: "Barlow, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Barlow, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  control: "6px"
  panel: "10px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "48px"
components:
  button-primary:
    backgroundColor: "{colors.route}"
    textColor: "#1a1400"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "48px"
  button-board:
    backgroundColor: "{colors.route}"
    textColor: "#1a1400"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "48px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "48px"
  status-available:
    backgroundColor: "{colors.ok-bg}"
    textColor: "{colors.ok}"
    rounded: "999px"
    padding: "7px 11px"
  status-not-available:
    backgroundColor: "{colors.no-bg}"
    textColor: "{colors.no}"
    rounded: "999px"
    padding: "7px 11px"
  status-not-recorded:
    backgroundColor: "{colors.unknown-bg}"
    textColor: "{colors.unknown}"
    rounded: "999px"
    padding: "7px 11px"
---

# Design System: Accessibility Aggregator — Patna

## Overview

**Creative North Star: "The Station Board"**

The interface is a Patna station enamel board: deep ink-green boards carry the
offer and the search, a railway-yellow route line orders the filters, and every
place is a numbered destination row whose access is stated like a service
status. Chrome stays in the board's vocabulary — condensed uppercase grotesque,
pictogram-plus-word status chips, station nodes on a line — so an evaluator
grasps the product from the first viewport and a visitor can act in it without
learning a new interface.

The system is flat enamel, not paper: no warm-cream ground, no serif display,
no card grids. Density is board-like and exact; the one saturated colour is
the route yellow, used for the line, the primary action, and active stations.

**Key Characteristics:**

- Ink-green enamel boards (`--board`) own the header, hero, detail header, and footer.
- One route yellow (`--route`) marks the line, the primary action, and the checked station.
- Barlow Condensed uppercase for board lettering; Barlow for reading text.
- Status is always a word with its pictogram — never colour or icon alone.
- Filters are stations on a route line, not a sidebar of checkboxes.

## Colors

A committed enamel-board palette: one deep green field, one signal yellow, enamel neutrals, and three muted status pairs that always travel with words.

### Primary

- **Board Ink-Green** (#0c2b23): the board field — header, hero, detail header, footer, station nodes, row badges.
- **Route Yellow** (#f2b705): the route stripe, primary buttons, checked stations, stop nodes, focus rings on boards.
- **Accent Teal** (#0b5c46): links, verified lines, and small text accents on enamel grounds.

### Neutral

- **Enamel** (#f2f3ee): page ground.
- **Surface** (#ffffff): panels, inputs, directory body.
- **Ink** (#16211d), **Ink Secondary** (#3f5248), **Ink Muted** (#5a6d62): the three text roles on light grounds.
- **Board Ink** (#f4f7f2) and **Board Secondary** (#c3d4ca): text roles on boards; secondary text is tinted from the board hue, never neutral gray.

### Status

- **Available** (#125c36 on #dfeee2), **Not available** (#84311f on #f6e7de), **Not recorded** (#4a5a4f on #e9ede4): muted chips, always paired with the status word and a Lucide pictogram.

### Named Rules

**The One Yellow Rule.** Route yellow is reserved for the line, the primary action, checked stations, and focus on boards — never body text, never decoration elsewhere.

**The Words Rule.** No status is ever conveyed by colour or icon alone; every chip carries its word.

## Typography

**Display Font:** Barlow Condensed (Arial Narrow fallback)
**Body Font:** Barlow (system sans fallback)
**Label/Mono Font:** system mono, tabular numerals only for counts

**Character:** condensed board lettering shouts directions in caps; Barlow carries the reading. The contrast is the voice of the station.

### Hierarchy

- **Display** (700, clamp(40px, 6vw, 68px), 1.08): hero and detail board headlines, uppercase.
- **Headline** (700, 34px, 1.08, uppercase): section headings.
- **Title** (700, 29px detail / 23px rows, 1.08): listing names, feature panels.
- **Body** (400, 17px, 1.55): reading text, max measure ~68ch.
- **Label** (700, 14px, uppercase stations): station and meta labels.

### Named Rules

**The Board Caps Rule.** Condensed uppercase is for board lettering only — headings, brand, buttons on boards. Body copy stays sentence case.

## Layout

Container max-width 1180px with 24px gutters. The home page stacks: board hero (search and status legend inside), browse section with full-width route-line filter panel above the directory panel, then the three-stop verification explainer. Listing rows are a single panel of ruled rows (64px badge column + content). Detail pages open with a board header and meta cells, then a white access panel. Breakpoints: 900px (stack hero legend, route line to 2 columns, stops vertical, meta 2×2) and 560px (nav hidden, search controls full width, route line 1 column, rows single column).

## Elevation & Depth

Flat by design. Depth is tonal, not shadowed: boards sit on enamel, panels sit on enamel with a 1px hairline border, and rows separate with hairlines. No shadows are used anywhere in the shipped CSS.

### Named Rules

**The Flat Enamel Rule.** No drop shadows; separation comes from board/ground contrast and hairlines.

## Shapes

Small radii on a severe grid: controls 6px, panels 10px, status chips fully round (999px), station and row badges circular with a thick board ring. The route stripe is 8–10px of route yellow with dark station ticks; the route line itself is a 6px board bar behind the station nodes.

## Components

### Buttons

- **Shape:** 6px radius, min-height 48px, 700 weight.
- **Primary:** route yellow with near-black ink text (`#1a1400`), hover deepens to `#d9a404`.
- **Board variant:** condensed uppercase 19px on route yellow, for board search and 404.
- **Quiet:** transparent with ink text and a 35% ink border, hover washes 6% ink.

### Chips

- **Style:** pill (999px), 13px bold, pictogram 14px Lucide icon + status word.
- **State:** three fixed semantic pairs (Available / Not available / Not recorded); never interactive.

### Cards / Containers

- **Corner Style:** panels 10px; the directory is one panel of ruled rows, never a grid of cards.
- **Background:** white surface on enamel; access panel white with a 2px board top rule on its feature list.
- **Border:** 1px hairline (`rgba(22,33,29,0.16)`); empty state uses a dashed 2px border.

### Inputs / Fields

- **Style:** white, 1px border at 35% ink, 6px radius, 48px min-height, 16px text.
- **Focus:** 3px outline — accent teal on light grounds, route yellow on boards.

### Navigation

Board-green bar with yellow brand mark; white links with yellow underline on hover; nav hidden below 560px. Footer mirrors the board with a route-yellow top stripe.

### Route-Line Filter (signature)

Five feature stations on a continuous board line inside the filter panel. Each station is a real checkbox inside a label: unchecked node is a white ring on the line, checked node fills route yellow. The label carries the node, the feature label in words, and a Lucide pictogram. Submitting is a plain GET — the route works with JavaScript disabled and state lives in the URL.

### Board Row (signature)

A numbered destination row: circular yellow-ringed badge with the index, kind/category meta, condensed place name as a link, locality with pin, description, available-feature chips (pictogram + "{feature} available"), a factual count line ("2 of 5 recorded available · 3 not recorded"), verification line, and a real "View access details" link.

## Do's and Don'ts

### Do:

- **Do** state every accessibility status in words with its pictogram.
- **Do** keep the route line continuous behind stations; make the checked node route yellow.
- **Do** keep search and filters as plain GET forms with state in the URL.
- **Do** use route yellow only for the line, primary actions, checked stations, and board focus.
- **Do** keep 48px targets, visible focus, and reduced-motion support.

### Don't:

- **Don't** use serif display, warm-cream paper grounds, or card grids — this world replaced the municipal-directory look.
- **Don't** add gradients, glows, glass, or shadows; the board is flat enamel.
- **Don't** convey status by colour or icon alone, or invent an accessibility fact.
- **Don't** put a kicker/eyebrow above headings.
- **Don't** use emoji as icons; Lucide only, one stroke weight family.
