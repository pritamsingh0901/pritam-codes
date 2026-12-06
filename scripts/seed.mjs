/**
 * Seed the Neon `listings` table from lib/seed-data.js.
 *
 * Usage:
 *   1. Run db/schema.sql once in the Neon SQL Editor.
 *   2. Set DATABASE_URL (locally in .env.local is not read by this script;
 *      pass it inline, e.g. PowerShell: $env:DATABASE_URL="postgresql://…")
 *   3. npm run db:seed            → upserts all seed listings
 *      npm run db:seed -- --dry-run → prints what would be seeded, no DB writes
 */
import { neon } from "@neondatabase/serverless";
import { seedListings } from "../lib/seed-data.js";

const dryRun = process.argv.includes("--dry-run");

if (dryRun) {
  console.log(`Dry run: ${seedListings.length} listings would be seeded:`);
  for (const l of seedListings) console.log(`  - ${l.slug} (${l.kind})`);
  process.exit(0);
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "DATABASE_URL is not set. Copy your Neon pooled connection string first (see PROJECT.md §7)."
  );
  process.exit(1);
}

const sql = neon(url);

for (const l of seedListings) {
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
      l.slug,
      l.kind,
      l.name,
      l.category,
      l.locality,
      l.address ?? null,
      l.description,
      l.dateLabel ?? null,
      l.eventDate ?? null,
      l.venueName ?? null,
      JSON.stringify(l.features),
      l.verifiedAt ?? null,
      l.sourceNote ?? null,
      l.photoUrl ?? null,
      l.sortOrder ?? 0,
    ]
  );
  console.log(`Upserted ${l.slug}`);
}

console.log(`Done. ${seedListings.length} listings seeded.`);
