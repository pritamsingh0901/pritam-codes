"use client";

import { useState } from "react";

export default function CorrectionForm({ slug }) {
  const [form, setForm] = useState({
    category: "accessibility",
    message: "",
    name: "",
    contact: "",
    website: "",
  });
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setState("sending");
    setError("");
    const res = await fetch("/api/corrections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, listingSlug: slug }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(
        data.errors
          ? Object.values(data.errors)[0]
          : data.error ?? "Could not send. Please try again."
      );
      setState("error");
      return;
    }
    setState("sent");
  }

  if (state === "sent") {
    return (
      <section className="access-panel" id="suggest-correction" aria-labelledby="correction-heading">
        <h2 id="correction-heading">Thank you</h2>
        <p className="panel-sub" role="status">
          Your suggestion has been recorded for the organisers to review.
          Nothing is changed publicly until it is checked.
        </p>
      </section>
    );
  }

  return (
    <section className="access-panel" id="suggest-correction" aria-labelledby="correction-heading">
      <h2 id="correction-heading">Spot something wrong?</h2>
      <p className="panel-sub">
        Suggest a correction — for example a ramp that exists but is not
        recorded, or a date that has changed. Submissions are reviewed by
        the organisers before anything changes.
      </p>

      <form className="correction-form" onSubmit={onSubmit}>
        {state === "error" ? (
          <p className="form-alert" role="alert">{error}</p>
        ) : null}

        {/* Honeypot: hidden from people, tempting to bots */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="honeypot"
          value={form.website}
          onChange={set("website")}
        />

        <div className="admin-field">
          <label htmlFor="cf-category">What is this about?</label>
          <select id="cf-category" value={form.category} onChange={set("category")}>
            <option value="accessibility">Accessibility information</option>
            <option value="incorrect-info">Incorrect information</option>
            <option value="date">Date has changed</option>
            <option value="other">Something else</option>
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor="cf-message">Your suggestion</label>
          <textarea
            id="cf-message"
            rows={4}
            required
            value={form.message}
            onChange={set("message")}
            placeholder="E.g. There is a ramp at the side entry; I used it on 2 December."
          />
        </div>

        <div className="correction-row">
          <div className="admin-field">
            <label htmlFor="cf-name">Your name (optional)</label>
            <input id="cf-name" value={form.name} onChange={set("name")} autoComplete="name" />
          </div>
          <div className="admin-field">
            <label htmlFor="cf-contact">Contact (optional)</label>
            <input id="cf-contact" value={form.contact} onChange={set("contact")} autoComplete="email" />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send suggestion"}
        </button>
      </form>
    </section>
  );
}
