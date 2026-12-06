import { getAllListings } from "../../../lib/listings.js";
import { isAdminConfigured } from "../../../lib/auth.js";

/** Deployment check: open /api/health after deploying to Vercel.
 *  mode "neon" = DATABASE_URL connected. mode "seed" = fallback dataset.
 *  mode "file" = local dev admin edits (data/listings.json). */
export async function GET() {
  const { listings, mode } = await getAllListings();
  return Response.json({
    ok: true,
    mode,
    listings: listings.length,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    adminConfigured: isAdminConfigured(),
    time: new Date().toISOString(),
  });
}
