/**
 * Capture NTCC evidence screenshots (home + detail, desktop + mobile).
 * Usage: start the app (npm run dev / npm run start), then
 *   npm run screenshots
 *   PW_CHANNEL=msedge npm run screenshots   (reuse installed Edge on Windows)
 * Output: docs/screenshots/*.png
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = (process.env.SCREENSHOT_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const outDir = path.join(process.cwd(), "docs", "screenshots");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
});

async function shoot(name, url, viewport) {
  const page = await browser.newPage({ viewport });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(outDir, name) });
  await page.close();
  console.log("saved", name);
}

await shoot("home-desktop.png", `${base}/`, { width: 1440, height: 900 });
await shoot("detail-desktop.png", `${base}/listings/bihar-museum`, { width: 1440, height: 900 });
await shoot("home-mobile.png", `${base}/`, { width: 390, height: 844 });
await shoot("detail-mobile.png", `${base}/listings/bihar-museum`, { width: 390, height: 844 });

await browser.close();
console.log(`Done. Screenshots in ${outDir}`);
