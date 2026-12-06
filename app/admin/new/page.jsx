import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/admin-guard.js";
import AdminForm from "../../../components/AdminForm";

export const metadata = { title: "Add listing · Admin" };
export const dynamic = "force-dynamic";

export default async function NewListingPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div className="container detail">
      <p className="eyebrow">Admin</p>
      <h1 style={{ marginBottom: 8 }}>Add a listing</h1>
      <p className="detail-desc" style={{ marginBottom: 24 }}>
        Mark a feature “Available” only when it has been recorded for this
        place. Leave the verified date blank until it is confirmed.
      </p>
      <AdminForm />
    </div>
  );
}
