import crypto from "node:crypto";

/**
 * Minimal admin auth — one shared password, signed session cookie.
 * - Set ADMIN_PASSWORD (and optionally ADMIN_SECRET) in Vercel env vars.
 * - In local dev only (NODE_ENV !== "production"), password "admin123"
 *   works so the panel can be tried without any setup. It is disabled
 *   automatically in production.
 */

export const ADMIN_COOKIE = "aa_admin";

function secret() {
  return (
    process.env.ADMIN_SECRET ||
    process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV !== "production" ? "dev-only-secret-change-me" : "")
  );
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD) || process.env.NODE_ENV !== "production";
}

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

export function checkPassword(input) {
  if (!input || typeof input !== "string") return false;
  const expected =
    process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV !== "production" ? "admin123" : "");
  if (!expected) return false;
  const a = sha256(input);
  const b = sha256(expected);
  return crypto.timingSafeEqual(a, b);
}

const SESSION_MS = 8 * 60 * 60 * 1000;

export function createSessionToken() {
  const body = Buffer.from(
    JSON.stringify({ role: "admin", exp: Date.now() + SESSION_MS })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !secret()) return false;
  const [body, sig] = token.split(".");
  if (!body || !sig) return false;

  const expected = crypto
    .createHmac("sha256", secret())
    .update(body)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return payload.role === "admin" && Number(payload.exp) > Date.now();
  } catch {
    return false;
  }
}
