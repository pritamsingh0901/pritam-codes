import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  checkPassword,
  createSessionToken,
  isAdminConfigured,
} from "../../../../lib/auth.js";

export async function POST(request) {
  if (!isAdminConfigured()) {
    return Response.json(
      {
        error:
          "Admin password is not configured. Set ADMIN_PASSWORD in your environment (see .env.example).",
      },
      { status: 503 }
    );
  }

  let password = "";
  try {
    ({ password } = await request.json());
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!checkPassword(password)) {
    return Response.json({ error: "Incorrect password" }, { status: 401 });
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
    secure: process.env.NODE_ENV === "production",
  });
  return Response.json({ ok: true });
}
