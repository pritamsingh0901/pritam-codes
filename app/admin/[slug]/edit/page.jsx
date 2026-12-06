import { notFound, redirect } from "next/navigation";
import { isAdmin } from "../../../../lib/admin-guard.js";
import { getListingBySlug } from "../../../../lib/listings.js";
import AdminForm from "../../../../components/AdminForm";

export const metadata = { title: "Edit listing · Admin" };
export const dynamic = "force-dynamic";

export default async function EditListingPage({ params }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { slug } = await params;
  const { listing } = await getListingBySlug(slug);
  if (!listing) notFound();

  return (
    <div className="container detail">
      <p className="eyebrow">Admin</p>
      <h1 style={{ marginBottom: 8 }}>Edit “{listing.name}”</h1>
      <p className="detail-desc" style={{ marginBottom: 24 }}>
        Update the recorded facts only. The URL slug stays the same so shared
        links keep working.
      </p>
      <AdminForm initial={listing} />
    </div>
  );
}
