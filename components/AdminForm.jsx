"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FEATURES, STATUSES } from "../lib/features.js";

const emptyFeatures = () =>
  Object.fromEntries(FEATURES.map((f) => [f.key, "not-recorded"]));

export default function AdminForm({ initial = null }) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => ({
    kind: initial?.kind ?? "venue",
    name: initial?.name ?? "",
    category: initial?.category ?? "",
    locality: initial?.locality ?? "",
    address: initial?.address ?? "",
    description: initial?.description ?? "",
    dateLabel: initial?.dateLabel ?? "",
    eventDate: initial?.eventDate ?? "",
    venueName: initial?.venueName ?? "",
    photoUrl: initial?.photoUrl ?? "",
    sourceNote: initial?.sourceNote ?? "",
    verifiedAt: initial?.verifiedAt ?? "",
    sortOrder: initial?.sortOrder ?? 0,
    features: { ...emptyFeatures(), ...(initial?.features ?? {}) },
  }));

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const setFeature = (key) => (e) =>
    setForm((f) => ({
      ...f,
      features: { ...f.features, [key]: e.target.value },
    }));

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await fetch(
        isEdit ? `/api/admin/listings/${initial.slug}` : "/api/admin/listings",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        throw new Error(data.error ?? "Save failed");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirm(`Delete “${initial.name}”? This cannot be undone.`)) return;
    setSaving(true);
    const res = await fetch(`/api/admin/listings/${initial.slug}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Delete failed");
      setSaving(false);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  const fieldError = (key) =>
    fieldErrors[key] ? <p className="field-error">{fieldErrors[key]}</p> : null;

  const textField = (key, label, { textarea = false, type = "text" } = {}) => (
    <div className="admin-field">
      <label htmlFor={`af-${key}`}>{label}</label>
      {textarea ? (
        <textarea
          id={`af-${key}`}
          name={key}
          rows={5}
          value={form[key] ?? ""}
          onChange={set(key)}
        />
      ) : (
        <input
          id={`af-${key}`}
          name={key}
          type={type}
          value={form[key] ?? ""}
          onChange={set(key)}
        />
      )}
      {fieldError(key)}
    </div>
  );

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      {error ? (
        <p className="form-alert" role="alert">{error}</p>
      ) : null}

      {isEdit ? (
        <p className="admin-slug">
          URL slug (cannot change): <code>{initial.slug}</code>
        </p>
      ) : null}

      <div className="admin-grid">
        <div className="admin-field">
          <label htmlFor="af-kind">Type</label>
          <select id="af-kind" name="kind" value={form.kind} onChange={set("kind")}>
            <option value="venue">Venue</option>
            <option value="event">Event</option>
          </select>
        </div>
        {textField("name", "Name")}
        {textField("category", "Category")}
        {textField("locality", "Locality")}
        {textField("address", "Address")}
        {textField("dateLabel", "Date label (events, e.g. Annual · Confirm dates)")}
        {textField("eventDate", "Event date (concrete date, optional)", { type: "date" })}
        {textField("venueName", "Held at (events)")}
        {textField("photoUrl", "Photo URL (https, optional)")}
        {textField("verifiedAt", "Verified on (leave blank until confirmed)", { type: "date" })}
        {textField("sortOrder", "Sort order", { type: "number" })}
      </div>

      {textField("description", "Description", { textarea: true })}
      {textField("sourceNote", "Source note / before-you-visit note", { textarea: true })}

      <fieldset className="admin-features">
        <legend>Accessibility features</legend>
        <p className="admin-hint">
          Only mark “Available” after it has been recorded for this place.
          Unknown stays “Not recorded”.
        </p>
        {FEATURES.map((f) => (
          <div className="admin-field admin-feature-row" key={f.key}>
            <label htmlFor={`af-feat-${f.key}`}>{f.label}</label>
            <select
              id={`af-feat-${f.key}`}
              value={form.features[f.key]}
              onChange={setFeature(f.key)}
            >
              {Object.entries(STATUSES).map(([key, meta]) => (
                <option key={key} value={key}>{meta.label}</option>
              ))}
            </select>
            {fieldError(f.key)}
          </div>
        ))}
      </fieldset>

      <div className="admin-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Add listing"}
        </button>
        <a className="btn btn-quiet" href="/admin">Cancel</a>
        {isEdit ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={onDelete}
            disabled={saving}
          >
            Delete listing
          </button>
        ) : null}
      </div>
    </form>
  );
}
