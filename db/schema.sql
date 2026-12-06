-- Neon (PostgreSQL) schema — Local Event & Venue Accessibility Aggregator
-- Run this once in the Neon SQL Editor (or via psql) after creating your
-- Neon project. Safe to re-run: creates are IF NOT EXISTS, and the ALTER
-- adds event_date to databases created from the earlier schema version.
--
-- status values: 'available' | 'not-available' | 'not-recorded'
-- verified_at stays NULL until the team has confirmed the listing
-- (on-site visit or venue confirmation). NULL displays as "Verification pending".
-- event_date: concrete date for dated events; browse hides past events.

CREATE TABLE IF NOT EXISTS listings (
  slug         TEXT PRIMARY KEY,
  kind         TEXT NOT NULL CHECK (kind IN ('venue', 'event')),
  name         TEXT NOT NULL,
  category     TEXT NOT NULL,
  locality     TEXT NOT NULL,
  address      TEXT,
  description  TEXT NOT NULL,
  date_label   TEXT,                 -- display label, e.g. 'Annual · Confirm dates'
  event_date   DATE,                 -- concrete date when known (expiry)
  venue_name   TEXT,                 -- events only: where it is held
  features     JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_at  DATE,
  source_note  TEXT,
  photo_url    TEXT,
  sort_order   INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE listings ADD COLUMN IF NOT EXISTS event_date DATE;

CREATE INDEX IF NOT EXISTS listings_kind_idx ON listings (kind);
CREATE INDEX IF NOT EXISTS listings_sort_idx ON listings (sort_order);
CREATE INDEX IF NOT EXISTS listings_event_date_idx ON listings (event_date);

-- "Suggest a correction" submissions from listing detail pages.
CREATE TABLE IF NOT EXISTS corrections (
  id           SERIAL PRIMARY KEY,
  listing_slug TEXT NOT NULL,
  category     TEXT NOT NULL DEFAULT 'other',
  message      TEXT NOT NULL,
  name         TEXT,
  contact      TEXT,
  status       TEXT NOT NULL DEFAULT 'new',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
