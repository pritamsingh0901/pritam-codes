"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { FEATURES } from "../lib/features.js";

/**
 * GET form — works without JavaScript on desktop; on mobile the body
 * collapses behind a toggle (with a <noscript> fallback that always
 * shows it). Stations are real checkboxes, so the keyboard path and
 * screen-reader labels are unchanged.
 */
export default function SearchFilters({
  q = "",
  kind = "",
  features = [],
  verifiedOnly = false,
  sort = "",
  counts = {},
}) {
  const [open, setOpen] = useState(false);
  const activeCount =
    features.length +
    (verifiedOnly ? 1 : 0) +
    (kind ? 1 : 0) +
    (q.trim() ? 1 : 0) +
    (sort ? 1 : 0);
  const hasFilters = activeCount > 0;

  return (
    <form className="filters" method="get" action="/#results" aria-label="Search and filters">
      <div className="filters-head">
        <div>
          <h3>Search &amp; filter</h3>
          <p className="filters-sub">Stations light up when a place records that accessibility as available.</p>
        </div>
        <button
          type="button"
          className="btn btn-quiet btn-sm filters-toggle"
          aria-expanded={open}
          aria-controls="filter-body"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Hide filters" : `Filters${activeCount ? ` (${activeCount} active)` : ""}`}
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={open ? "toggle-chevron open" : "toggle-chevron"}
          />
        </button>
      </div>

      <noscript>
        <style>{".filter-body{display:block !important}"}</style>
      </noscript>

      <div id="filter-body" className={`filter-body${open ? " open" : ""}`}>
        <div className="filter-fields">
          <div>
            <label className="field-label" htmlFor="filter-q">Keyword</label>
            <input
              id="filter-q"
              name="q"
              type="search"
              placeholder="Search"
              defaultValue={q}
              autoComplete="off"
              list="listing-suggestions"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="filter-kind">Show</label>
            <select id="filter-kind" name="kind" defaultValue={kind}>
              <option value="">Venues and events</option>
              <option value="venue">Venues only</option>
              <option value="event">Events only</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="filter-sort">Sort by</label>
            <select id="filter-sort" name="sort" defaultValue={sort}>
              <option value="">Recommended (verified first)</option>
              <option value="az">Name A to Z</option>
              <option value="type">Venues first</option>
            </select>
          </div>
        </div>

        <fieldset>
          <legend>Accessibility available</legend>
          <ul className="route-line">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <li key={f.key}>
                  <label className="check-station">
                    <input
                      type="checkbox"
                      name="feature"
                      value={f.key}
                      defaultChecked={features.includes(f.key)}
                    />
                    <span className="station-node" aria-hidden="true">
                      <Icon strokeWidth={1.75} />
                    </span>
                    <span className="station-label">
                      {f.label}
                      {typeof counts[f.key] === "number" ? (
                        <span className="facet-count station-count">
                          {counts[f.key]} recorded
                        </span>
                      ) : null}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <label className="check-row verified-row">
          <input
            type="checkbox"
            name="verified"
            value="1"
            defaultChecked={verifiedOnly}
          />
          Verified listings only
        </label>

        <div className="filters-actions">
          <button type="submit" className="btn btn-primary">Show matching listings</button>
          {hasFilters ? (
            <Link className="clear-filters" href="/#results">Clear search and filters</Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
