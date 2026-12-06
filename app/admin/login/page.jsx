import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/admin-guard.js";
import LoginForm from "../../../components/LoginForm";

export const metadata = { title: "Admin sign in · Accessibility Aggregator" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  const devHint =
    process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD;

  return (
    <div className="container detail">
      <p className="eyebrow">Admin</p>
      <h1>Sign in to manage listings</h1>
      <p className="detail-desc" style={{ margin: "12px 0 24px" }}>
        Organisers only. Use this panel to add listings, record accessibility
        features, set verification dates, and review correction suggestions.
      </p>
      <LoginForm devHint={devHint} />
    </div>
  );
}
