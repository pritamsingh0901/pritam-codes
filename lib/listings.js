import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { seedListings } from "./seed-data.js";
import { FEATURES, statusOf } from "./features.js";

/**
 * Data layer — three sources, in precedence order:
 *  1. Neon PostgreSQL        when DATABASE_URL is set (production on Vercel)
 *  2. data/listings.json     local admin edits in dev (created by /admin)
 *  3. lib/seed-data.js       built-in dataset, zero-config deploy fallback
 * Any database error falls back instead of breaking the page.
 * `mode` in results tells you which source answered.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const LISTINGS_FILE = path.join(DATA_DIR, "listings.json");

const COLUMNS =
  "slug, kind, name, category, locality, address, description, date_label AS \"dateLabel\", event_date AS \"eventDate\", venue_name AS \"venueName\", features, verified_at AS \"verifiedAt\", source_note AS \"sourceNote\", photo_url AS \"photoUrl\", sort_order AS \"sortOrder\"";

const toDateString = (v) => (v ? new Date(v).toISOString().slice(0, 10) : null);

function normalise(row) {
  return {
    ...row,
    features:
      typeof row.features === "string"
        ? JSON.parse(row.features)
        : row.features ?? {},
    verifiedAt: toDateString(row.verifiedAt),
    eventDate: toDateString(row.eventDate),
  };
}

/* ---------------- file-backed store (dev admin edits) ---------------- */

function readFileListings() {
  try {
    const raw = fs.readFileSync(LISTINGS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeFileListings(listings) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(LISTINGS_FILE, JSON.stringify(listings, null, 2), "utf8");
}

/* ---------------- reads ---------------- */

export async function getAllListings() {
  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      const rows = await sql.query(
        `SELECT ${COLUMNS} FROM listings ORDER BY sort_order ASC, name ASC`
      );
      if (rows.length > 0) return { listings: rows.map(normalise), mode: "neon" };
    } catch (err) {
      console.error("[listings] Neon query failed, falling back:", err.message);
    }
  }

  const fileListings = readFileListings();
  if (fileListings) return { listings: fileListings, mode: "file" };

  return { listings: seedListings, mode: "seed" };
}

export async function getListingBySlug(slug) {
  const { listings, mode } = await getAllListings();
  return { listing: listings.find((l) => l.slug === slug) ?? null, mode };
}

/* ---------------- filtering / searching ---------------- */

const VALID_FEATURE_KEYS = new Set(FEATURES.map((f) => f.key));
const todayString = () => new Date().toISOString().slice(0, 10);

function haystackFor(listing) {
  const base = [
    listing.name,
    listing.category,
    listing.locality,
    listing.address ?? "",
    listing.description,
    listing.venueName ?? "",
    listing.kind,
  ].join(" ");

  // Synonyms: the words people actually type ("elevator", "wheelchair")
  // join the haystack only when that feature is recorded available.
  const featureWords = FEATURES.flatMap((f) =>
    statusOf(listing, f.key) === "available"
      ? [f.label, ...(f.aliases ?? [])]
      : []
  ).join(" ");

  return `${base} ${featureWords}`.toLowerCase();
}

export function sortListings(listings, sort = "") {
  const list = [...listings];
  if (sort === "az") {
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === "type") {
    return list.sort(
      (a, b) =>
        (a.kind === b.kind ? 0 : a.kind === "venue" ? -1 : 1) ||
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
    );
  }
  // Default ("recommended"): verified listings first, then seed order.
  return list.sort(
    (a, b) =>
      Number(Boolean(b.verifiedAt)) - Number(Boolean(a.verifiedAt)) ||
      (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );
}

export function filterListings(
  listings,
  { q = "", features = [], kind = "", verifiedOnly = false, sort = "" } = {}
) {
  const terms = q
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);
  const wanted = features.filter((f) => VALID_FEATURE_KEYS.has(f));
  const today = todayString();

  const matched = listings.filter((listing) => {
    // Past events disappear from browse/search (detail URL still resolves).
    if (listing.kind === "event" && listing.eventDate && listing.eventDate < today) {
      return false;
    }
    if (kind && listing.kind !== kind) return false;
    if (verifiedOnly && !listing.verifiedAt) return false;

    if (terms.length > 0) {
      const haystack = haystackFor(listing);
      if (!terms.every((t) => haystack.includes(t))) return false;
    }

    // A filter passes only when the feature is recorded as available.
    // "Not recorded" never counts as a match.
    return wanted.every((key) => statusOf(listing, key) === "available");
  });

  return sortListings(matched, sort);
}

export async function searchListings(params = {}) {
  const { listings, mode } = await getAllListings();
  return { listings: filterListings(listings, params), mode };
}

/** Available-count per feature, for facet labels in the filter panel. */
export function facetCounts(listings) {
  const counts = {};
  for (const f of FEATURES) {
    counts[f.key] = listings.filter(
      (l) => statusOf(l, f.key) === "available"
    ).length;
  }
  return counts;
}

/* ---------------- writes (admin) ---------------- */

export async function upsertListing(listing) {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql.query(
      `INSERT INTO listings
         (slug, kind, name, category, locality, address, description,
          date_label, event_date, venue_name, features, verified_at,
          source_note, photo_url, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       ON CONFLICT (slug) DO UPDATE SET
         kind = EXCLUDED.kind, name = EXCLUDED.name,
         category = EXCLUDED.category, locality = EXCLUDED.locality,
         address = EXCLUDED.address, description = EXCLUDED.description,
         date_label = EXCLUDED.date_label, event_date = EXCLUDED.event_date,
         venue_name = EXCLUDED.venue_name, features = EXCLUDED.features,
         verified_at = EXCLUDED.verified_at,
         source_note = EXCLUDED.source_note, photo_url = EXCLUDED.photo_url,
         sort_order = EXCLUDED.sort_order`,
      [
        listing.slug,
        listing.kind,
        listing.name,
        listing.category,
        listing.locality,
        listing.address ?? null,
        listing.description,
        listing.dateLabel ?? null,
        listing.eventDate ?? null,
        listing.venueName ?? null,
        JSON.stringify(listing.features),
        listing.verifiedAt ?? null,
        listing.sourceNote ?? null,
        listing.photoUrl ?? null,
        listing.sortOrder ?? 0,
      ]
    );
    return { mode: "neon" };
  }

  const { listings } = await getAllListings();
  const next = listings.filter((l) => l.slug !== listing.slug);
  next.push(listing);
  next.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  writeFileListings(next);
  return { mode: "file" };
}

export async function deleteListing(slug) {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql.query(`DELETE FROM listings WHERE slug = $1`, [slug]);
    return { mode: "neon" };
  }

  const { listings } = await getAllListings();
  writeFileListings(listings.filter((l) => l.slug !== slug));
  return { mode: "file" };
}
