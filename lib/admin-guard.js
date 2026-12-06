import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "./auth.js";

export async function isAdmin() {
  const jar = await cookies();
  return verifySessionToken(jar.get(ADMIN_COOKIE)?.value);
}

export const unauthorized = () =>
  Response.json({ error: "Admin login required" }, { status: 401 });
