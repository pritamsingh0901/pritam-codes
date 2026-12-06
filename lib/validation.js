import { FEATURES } from "./features.js";

const STATUSES = new Set(["available", "not-available", "not-recorded"]);

export function slugify(input = "") {
  const slug = String(input)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "listing";
}

const trim = (v, max) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

function validDate(v) {
  if (!v) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/**
 * Validate + normalise an admin listing payload.
 * Returns { ok, errors: {field: message}, value }.
 */
export function validateListing(input = {}) {
  const errors = {};

  const value = {
    slug: trim(input.slug, 90),
    kind: input.kind === "event" ? "event" : "venue",
    name: trim(input.name, 120),
    category: trim(input.category, 60),
    locality: trim(input.locality, 80),
    address: trim(input.address, 200),
    description: trim(input.description, 2000),
    dateLabel: trim(input.dateLabel, 80),
    venueName: trim(input.venueName, 120),
    sourceNote: trim(input.sourceNote, 1000),
    photoUrl: trim(input.photoUrl, 500),
    verifiedAt: trim(input.verifiedAt, 20) || null,
    eventDate: trim(input.eventDate, 20) || null,
    sortOrder: Number.isFinite(Number(input.sortOrder))
      ? Number(input.sortOrder)
      : 0,
    features: {},
  };

  if (!value.name) errors.name = "Name is required";
  if (!value.category) errors.category = "Category is required";
  if (!value.locality) errors.locality = "Locality is required";
  if (!value.description) errors.description = "Description is required";
  if (value.photoUrl) {
    try {
      const u = new URL(value.photoUrl);
      if (!["http:", "https:"].includes(u.protocol)) throw new Error();
    } catch {
      errors.photoUrl = "Photo URL must be a valid http(s) URL";
    }
  }
  if (!validDate(value.verifiedAt)) {
    errors.verifiedAt = "Verified date must be YYYY-MM-DD";
  }
  if (!validDate(value.eventDate)) {
    errors.eventDate = "Event date must be YYYY-MM-DD";
  }

  for (const f of FEATURES) {
    const s = input.features?.[f.key] ?? "not-recorded";
    value.features[f.key] = STATUSES.has(s) ? s : "not-recorded";
    if (!STATUSES.has(s)) errors[f.key] = "Invalid status";
  }

  // Empty strings become null for nullable display fields.
  for (const k of ["address", "dateLabel", "venueName", "sourceNote", "photoUrl"]) {
    if (!value[k]) value[k] = null;
  }

  return { ok: Object.keys(errors).length === 0, errors, value };
}

const CORRECTION_CATEGORIES = new Set([
  "accessibility",
  "incorrect-info",
  "date",
  "other",
]);

export function validateCorrection(input = {}) {
  const errors = {};
  const value = {
    listingSlug: trim(input.listingSlug, 90),
    category: CORRECTION_CATEGORIES.has(input.category)
      ? input.category
      : "other",
    message: trim(input.message, 2000),
    name: trim(input.name, 80),
    contact: trim(input.contact, 120),
  };

  if (!/^[a-z0-9-]+$/.test(value.listingSlug)) {
    errors.listingSlug = "Unknown listing";
  }
  if (value.message.length < 10) {
    errors.message = "Please add a little more detail (at least 10 characters)";
  }

  return { ok: Object.keys(errors).length === 0, errors, value };
}
