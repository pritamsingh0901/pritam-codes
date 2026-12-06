import Link from "next/link";
import { Search, X } from "lucide-react";
import {
  getAllListings,
  filterListings,
  facetCounts,
} from "../lib/listings.js";
import { FEATURES, STATUSES } from "../lib/features.js";
import ListingCard from "../components/ListingCard";
import SearchFilters from "../components/SearchFilters";
import StatusBadge from "../components/StatusBadge";

export const metadata = {
  title: "Accessibility Aggregator — Local events & venues in Patna",
  description:
    "Search local events and venues in Patna and read their recorded accessibility — step-free entry, ramps, lifts, inclusive seating and parking — before you visit.",
};

const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const asString = (v) => (Array.isArray(v) ? v[0] ?? "" : v ?? "");

const TRY_CHIPS = [
  { label: "Step-free entry", href: "/?feature=stepFreeEntry#results" },
  { label: "Lift / elevator", href: "/?feature=lift#results" },
  { label: "Museums", href: "/?q=museum#results" },
  { label: "Events only", href: "/?kind=event#results" },
];

export default async function HomePage({ searchParams }) {
  const params = await searchParams;
  const q = asString(params.q);
  const kind = asString(params.kind);
  const sort = asString(params.sort);
  const features = asArray(params.feature);
  const verifiedOnly = asString(params.verified) === "1";

  const { listings: all } = await getAllListings();

  // Facet counts ignore the feature selection itself (standard faceted
  // search), so each station shows how many listings it would keep.
  const base = filterListings(all, { q, kind, verifiedOnly });
  const counts = facetCounts(base);
  const listings = filterListings(all, {
    q,
    kind,
    verifiedOnly,
    sort,
    features,
  });

  // Closest matches for the empty state: relax the accessibility/verified
  // filters (keep keyword + type) and rank by how many wanted features
  // are recorded available. Honest data can legitimately filter to zero;
  // the visitor should still see the nearest options.
  let closest = [];
  if (listings.length === 0 && (features.length > 0 || verifiedOnly)) {
    const pool = filterListings(all, { q, kind });
    closest = pool
      .map((l) => ({
        listing: l,
        score:
          features.filter((f) => l.features?.[f] === "available").length +
          (verifiedOnly && l.verifiedAt ? 1 : 0),
      }))
      .filter((x) => x.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          (a.listing.sortOrder ?? 0) - (b.listing.sortOrder ?? 0)
      )
      .slice(0, 3)
      .map((x) => x.listing);
  }

  const hasFilters =
    q.trim() !== "" || kind !== "" || features.length > 0 || verifiedOnly || sort !== "";

  const buildHref = (mutate) => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q);
    if (kind) sp.set("kind", kind);
    features.forEach((f) => sp.append("feature", f));
    if (verifiedOnly) sp.set("verified", "1");
    if (sort) sp.set("sort", sort);
    mutate(sp);
    const qs = sp.toString();
    return qs ? `/?${qs}#results` : "/#results";
  };

  const chips = [
    ...(q.trim()
      ? [{ key: "q", label: `“${q.trim()}”`, href: buildHref((sp) => sp.delete("q")) }]
      : []),
    ...(kind
      ? [
          {
            key: "kind",
            label: kind === "venue" ? "Venues only" : "Events only",
            href: buildHref((sp) => sp.delete("kind")),
          },
        ]
      : []),
    ...features.map((key) => {
      const f = FEATURES.find((x) => x.key === key);
      return {
        key: `feature-${key}`,
        label: f?.label ?? key,
        href: buildHref((sp) => {
          const kept = sp.getAll("feature").filter((v) => v !== key);
          sp.delete("feature");
          kept.forEach((v) => sp.append("feature", v));
        }),
      };
    }),
    ...(verifiedOnly
      ? [
          {
            key: "verified",
            label: "Verified only",
            href: buildHref((sp) => sp.delete("verified")),
          },
        ]
      : []),
    ...(sort
      ? [
          {
            key: "sort",
            label:
              sort === "az" ? "Name A to Z" : sort === "type" ? "Venues first" : sort,
            href: buildHref((sp) => sp.delete("sort")),
          },
        ]
      : []),
  ];

  const suggestions = [
    ...new Set(all.flatMap((l) => [l.name, l.locality, l.category])),
  ];

  return (
    <>
      <section className="board" aria-labelledby="hero-heading">
        <div className="container">
          <p className="eyebrow">Patna · Events &amp; venues · Accessibility recorded</p>
          <h1 id="hero-heading">
            Find a place to go, and know what access to expect before you reach it
          </h1>
          <p className="board-lede">
            Local event and venue listings with accessibility recorded in plain
            words — step-free entry, ramps, lifts, seating and parking — so
            people with disabilities and senior citizens can plan with confidence.
          </p>

          <form className="board-search" method="get" action="/#results" role="search">
            <label htmlFor="hero-q">Search venues and events</label>
            <div className="board-search-row">
              <input
                id="hero-q"
                name="q"
                type="search"
                placeholder="Search"
                defaultValue={q}
                autoComplete="off"
                list="listing-suggestions"
              />
              {features.map((f) => (
                <input key={f} type="hidden" name="feature" value={f} />
              ))}
              {kind ? <input type="hidden" name="kind" value={kind} /> : null}
              {sort ? <input type="hidden" name="sort" value={sort} /> : null}
              {verifiedOnly ? (
                <input type="hidden" name="verified" value="1" />
              ) : null}
              <button type="submit" className="btn btn-board">
                <Search size={18} aria-hidden="true" />
                Search
              </button>
            </div>
            <datalist id="listing-suggestions">
              {suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </form>

          <p className="try-chips">
            <span>Try:</span>
            {TRY_CHIPS.map((chip) => (
              <Link key={chip.href} className="try-chip" href={chip.href}>
                {chip.label}
              </Link>
            ))}
          </p>

          <ul className="board-legend" aria-label="How accessibility statuses are worded">
            {Object.keys(STATUSES).map((key) => (
              <li key={key}>
                <StatusBadge status={key} />
                <span className="hint">
                  {key === "available" && "Recorded as present at this place"}
                  {key === "not-available" && "Recorded as absent at this place"}
                  {key === "not-recorded" && "Not checked yet — treat as unknown, not as a problem"}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="route-stripe" aria-hidden="true" />
      </section>

      <section className="browse" id="results" aria-labelledby="results-heading">
        <div className="container">
          <div className="browse-head">
            <h2 id="results-heading" tabIndex={-1}>
              {hasFilters ? "Matching listings" : "Venues and events in Patna"}
            </h2>
            <p className="result-count" aria-live="polite">
              {listings.length} {listings.length === 1 ? "result" : "results"}
              {hasFilters ? " for your search" : ""}
            </p>
            <form className="sort-mobile" method="get" action="/#results">
              {q.trim() ? <input type="hidden" name="q" value={q} /> : null}
              {kind ? <input type="hidden" name="kind" value={kind} /> : null}
              {features.map((f) => (
                <input key={f} type="hidden" name="feature" value={f} />
              ))}
              {verifiedOnly ? (
                <input type="hidden" name="verified" value="1" />
              ) : null}
              <label htmlFor="sort-mobile-select">Sort</label>
              <select id="sort-mobile-select" name="sort" defaultValue={sort}>
                <option value="">Recommended</option>
                <option value="az">Name A to Z</option>
                <option value="type">Venues first</option>
              </select>
              <button type="submit" className="btn btn-quiet btn-sm">Apply</button>
            </form>
          </div>

          {chips.length > 0 ? (
            <ul className="chip-row" aria-label="Active filters">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <Link className="active-chip" href={chip.href}>
                    {chip.label}
                    <X size={14} aria-hidden="true" />
                    <span className="visually-hidden">Remove filter {chip.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <SearchFilters
            q={q}
            kind={kind}
            features={features}
            verifiedOnly={verifiedOnly}
            sort={sort}
            counts={counts}
          />

          {listings.length > 0 ? (
            <ol className="directory">
              {listings.map((listing, i) => (
                <ListingCard key={listing.slug} listing={listing} index={i} />
              ))}
            </ol>
          ) : (
            <>
              <div className="empty-state">
                <h3>No listings match that search yet</h3>
                <p>
                  Accessibility is only marked “Available” after it has been
                  recorded for a place, so a new filter can legitimately come
                  back empty. Try removing a filter, or clear the search to
                  browse everything that is recorded so far.
                </p>
                <Link className="btn btn-quiet" href="/#results">Clear search and filters</Link>
              </div>

              {closest.length > 0 ? (
                <div className="closest">
                  <h3>Closest matches</h3>
                  <p className="closest-sub">
                    These places record some of what you asked for.
                  </p>
                  <ol className="directory">
                    {closest.map((listing, i) => (
                      <ListingCard key={listing.slug} listing={listing} index={i} />
                    ))}
                  </ol>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="explainer container" id="how-verification-works" aria-labelledby="how-heading">
        <h2 id="how-heading">How verification works</h2>
        <p>
          Scattered and out-of-date accessibility information is the problem this
          project exists to fix. A listing only tells you what has actually been
          recorded, and it shows you how sure we are.
        </p>
        <ol className="stops">
          <li>
            <span className="stop-node" aria-hidden="true">1</span>
            <h3>A place is listed</h3>
            <p>Real venues and events around Patna are added with their location, category and description.</p>
          </li>
          <li>
            <span className="stop-node" aria-hidden="true">2</span>
            <h3>Features are recorded honestly</h3>
            <p>Each feature is marked available, not available, or not recorded. Unknown stays unknown.</p>
          </li>
          <li>
            <span className="stop-node" aria-hidden="true">3</span>
            <h3>Verification is dated</h3>
            <p>Once the team confirms details on site or with the venue, the listing carries a “Verified on” date.</p>
          </li>
        </ol>
      </section>
    </>
  );
}
