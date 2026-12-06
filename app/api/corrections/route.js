import { validateCorrection } from "../../../lib/validation.js";
import { getListingBySlug } from "../../../lib/listings.js";
import { addCorrection } from "../../../lib/corrections.js";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Honeypot: real users never fill the hidden "website" field.
  if (body.website) {
    return Response.json({ ok: true });
  }

  const { ok, errors, value } = validateCorrection(body);
  if (!ok) {
    return Response.json({ error: "Validation failed", errors }, { status: 422 });
  }

  const { listing } = await getListingBySlug(value.listingSlug);
  if (!listing) {
    return Response.json({ error: "Unknown listing" }, { status: 404 });
  }

  try {
    await addCorrection(value);
  } catch (err) {
    console.error("[corrections] save failed:", err.message);
    return Response.json(
      {
        error:
          "Suggestions are not being stored right now (database not connected). Please tell the organisers directly.",
      },
      { status: 503 }
    );
  }

  return Response.json({ ok: true }, { status: 201 });
}
