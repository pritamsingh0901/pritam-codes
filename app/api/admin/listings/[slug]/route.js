import {
  getListingBySlug,
  upsertListing,
  deleteListing,
} from "../../../../../lib/listings.js";
import { validateListing } from "../../../../../lib/validation.js";
import { isAdmin, unauthorized } from "../../../../../lib/admin-guard.js";

export async function PUT(request, { params }) {
  if (!(await isAdmin())) return unauthorized();
  const { slug } = await params;

  const { listing: existing } = await getListingBySlug(slug);
  if (!existing) {
    return Response.json({ error: "Listing not found" }, { status: 404 });
  }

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

  // Slug is immutable on edit so existing links never break.
  const listing = { ...value, slug, sortOrder: existing.sortOrder ?? value.sortOrder };

  try {
    const { mode } = await upsertListing(listing);
    return Response.json({ mode, data: listing });
  } catch (err) {
    console.error("[admin] update failed:", err.message);
    return Response.json(
      { error: "Could not save. If using Neon, run db/schema.sql first." },
      { status: 503 }
    );
  }
}

export async function DELETE(_request, { params }) {
  if (!(await isAdmin())) return unauthorized();
  const { slug } = await params;

  const { listing } = await getListingBySlug(slug);
  if (!listing) {
    return Response.json({ error: "Listing not found" }, { status: 404 });
  }

  try {
    const { mode } = await deleteListing(slug);
    return Response.json({ mode, ok: true });
  } catch (err) {
    console.error("[admin] delete failed:", err.message);
    return Response.json({ error: "Could not delete listing." }, { status: 503 });
  }
}
