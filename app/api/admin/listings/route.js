import { getAllListings, upsertListing } from "../../../../lib/listings.js";
import { validateListing, slugify } from "../../../../lib/validation.js";
import { isAdmin, unauthorized } from "../../../../lib/admin-guard.js";

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const { listings, mode } = await getAllListings();
  return Response.json({ mode, count: listings.length, data: listings });
}

export async function POST(request) {
  if (!(await isAdmin())) return unauthorized();

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { ok, errors, value } = validateListing(body);
  if (!ok) {
    return Response.json({ error: "Validation failed", errors }, { status: 422 });
  }

  const { listings, mode } = await getAllListings();
  const taken = new Set(listings.map((l) => l.slug));
  let slug = slugify(body.slug || value.name);
  const base = slug;
  let n = 2;
  while (taken.has(slug)) slug = `${base}-${n++}`;

  const listing = {
    ...value,
    slug,
    sortOrder:
      value.sortOrder ||
      listings.reduce((m, l) => Math.max(m, l.sortOrder ?? 0), 0) + 1,
  };

  try {
    await upsertListing(listing);
  } catch (err) {
    console.error("[admin] create failed:", err.message);
    return Response.json(
      { error: "Could not save. If using Neon, run db/schema.sql first." },
      { status: 503 }
    );
  }

  return Response.json({ mode, data: listing }, { status: 201 });
}
