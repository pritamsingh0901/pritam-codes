import { getListingBySlug } from "../../../../lib/listings.js";

export async function GET(_request, { params }) {
  const { slug } = await params;
  const { listing, mode } = await getListingBySlug(slug);

  if (!listing) {
    return Response.json(
      { mode, error: "Listing not found" },
      { status: 404 }
    );
  }

  return Response.json(
    { mode, data: listing },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } }
  );
}
