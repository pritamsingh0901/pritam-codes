import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";

/**
 * "Suggest a correction" submissions (detail pages).
 * Neon table `corrections` in production; data/corrections.json in dev.
 */

const FILE = path.join(process.cwd(), "data", "corrections.json");

function readFile() {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFile(items) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function getCorrections() {
  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      const rows = await sql.query(
        `SELECT id::text AS id, listing_slug AS "listingSlug", category,
                message, name, contact, status,
                created_at AS "createdAt"
         FROM corrections ORDER BY created_at DESC LIMIT 100`
      );
      return { items: rows, mode: "neon" };
    } catch (err) {
      console.error("[corrections] Neon read failed:", err.message);
    }
  }
  return { items: readFile().reverse(), mode: "file" };
}

export async function addCorrection(data) {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql.query(
      `INSERT INTO corrections (listing_slug, category, message, name, contact)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id::text AS id, created_at AS "createdAt"`,
      [
        data.listingSlug,
        data.category,
        data.message,
        data.name || null,
        data.contact || null,
      ]
    );
    return { mode: "neon", item: rows[0] };
  }

  const items = readFile();
  const item = {
    id: `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    ...data,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  items.push(item);
  writeFile(items);
  return { mode: "file", item };
}

export async function deleteCorrection(id) {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql.query(`DELETE FROM corrections WHERE id::text = $1`, [String(id)]);
    return { mode: "neon" };
  }
  writeFile(readFile().filter((c) => c.id !== id));
  return { mode: "file" };
}
