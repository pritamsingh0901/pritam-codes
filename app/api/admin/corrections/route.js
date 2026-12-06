import { getCorrections, deleteCorrection } from "../../../../lib/corrections.js";
import { isAdmin, unauthorized } from "../../../../lib/admin-guard.js";

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const { items, mode } = await getCorrections();
  return Response.json({ mode, count: items.length, data: items });
}

export async function DELETE(request) {
  if (!(await isAdmin())) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }
  await deleteCorrection(id);
  return Response.json({ ok: true });
}
