import { searchListings } from "../../../lib/listings.js";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const kind = searchParams.get("kind") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const verifiedOnly = searchParams.get("verified") === "1";
  const features = searchParams.getAll("feature");

  const { listings, mode } = await searchListings({
    q,
    kind,
    sort,
    verifiedOnly,
    features,
  });

  return Response.json(
    { mode, count: listings.length, data: listings },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } }
  );
}
