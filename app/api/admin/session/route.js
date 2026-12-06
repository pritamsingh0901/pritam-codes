import { isAdminConfigured } from "../../../../lib/auth.js";
import { isAdmin } from "../../../../lib/admin-guard.js";

export async function GET() {
  return Response.json({
    authenticated: await isAdmin(),
    configured: isAdminConfigured(),
  });
}
