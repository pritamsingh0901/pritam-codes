import { cookies } from "next/headers";
import { ADMIN_COOKIE } from "../../../../lib/auth.js";

export async function POST() {
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return Response.json({ ok: true });
}
