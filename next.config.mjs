import path from "node:path";
import { fileURLToPath } from "node:url";

const isProduction = process.env.NODE_ENV === "production";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "img-src 'self' data: blob: https:",
      "style-src 'self' 'unsafe-inline'",
      // Next.js injects inline runtime scripts; keep 'unsafe-inline' here.
      // React dev mode also needs 'unsafe-eval' or hydration (and every
      // client component) fails on localhost — production does not.
      `script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"}`,
      "connect-src 'self'",
    ].join("; "),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // No custom server, no rewrites needed: this app deploys to Vercel as-is.
  reactStrictMode: true,
  // Pin the workspace root to this project (avoids lockfile confusion
  // when a parent folder also has a package-lock.json).
  outputFileTracingRoot: path.join(
    path.dirname(fileURLToPath(import.meta.url))
  ),
  images: {
    // Listing photos are added by admins via URL (photo_url). Restrict to
    // https hosts at apply time via your own image host if you add one.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
