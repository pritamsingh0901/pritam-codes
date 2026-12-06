import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/admin-guard.js";
import { getAllListings } from "../../lib/listings.js";
import { getCorrections } from "../../lib/corrections.js";
import LogoutButton from "../../components/LogoutButton";

export const metadata = { title: "Admin · Accessibility Aggregator" };
export const dynamic = "force-dynamic";

const MODE_NOTES = {
  neon: "Connected to Neon. Edits save to the production database.",
  file: "Local dev file mode (data/listings.json). Edits save on this machine only.",
  seed: "Seed mode: no database connected yet. Connect Neon (DATABASE_URL) so edits persist on Vercel — see PROJECT.md §7.",
};

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  const { listings, mode } = await getAllListings();
  const { items: corrections } = await getCorrections().catch(() => ({
    items: [],
  }));

  return (
    <div className="container admin-home">
      <div className="admin-home-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Manage listings</h1>
        </div>
        <div className="admin-home-actions">
          <Link className="btn btn-primary" href="/admin/new">Add listing</Link>
          <LogoutButton />
        </div>
      </div>

      <p className="mode-note" role="status">{MODE_NOTES[mode] ?? MODE_NOTES.seed}</p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Type</th>
              <th scope="col">Locality</th>
              <th scope="col">Verification</th>
              <th scope="col"><span className="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.slug}>
                <td>
                  <Link href={`/listings/${l.slug}`}>{l.name}</Link>
                  <span className="admin-slug-sm">{l.slug}</span>
                </td>
                <td>{l.kind === "event" ? "Event" : "Venue"}</td>
                <td>{l.locality}</td>
                <td>{l.verifiedAt ?? "Pending"}</td>
                <td>
                  <Link className="btn btn-quiet btn-sm" href={`/admin/${l.slug}/edit`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="access-panel" aria-labelledby="corrections-heading">
        <h2 id="corrections-heading">Correction suggestions</h2>
        <p className="panel-sub">
          Submitted from listing pages. Review before changing anything publicly.
        </p>
        {corrections.length === 0 ? (
          <p className="panel-note">No suggestions yet.</p>
        ) : (
          <ul className="correction-list">
            {corrections.map((c) => (
              <li key={c.id}>
                <p>
                  <strong>
                    <Link href={`/listings/${c.listingSlug}`}>{c.listingSlug}</Link>
                  </strong>{" "}
                  · {c.category} · {String(c.createdAt).slice(0, 10)}
                </p>
                <p>{c.message}</p>
                {(c.name || c.contact) && (
                  <p className="correction-meta">
                    {c.name}
                    {c.name && c.contact ? " · " : ""}
                    {c.contact}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
