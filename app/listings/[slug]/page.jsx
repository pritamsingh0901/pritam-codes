import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Navigation } from "lucide-react";
import { getListingBySlug, getAllListings } from "../../../lib/listings.js";
import { FEATURES, statusOf } from "../../../lib/features.js";
import StatusBadge from "../../../components/StatusBadge";
import ListingCard, { formatDate } from "../../../components/ListingCard";
import CorrectionForm from "../../../components/CorrectionForm";
import DetailActions from "../../../components/DetailActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { listing } = await getListingBySlug(slug);
  if (!listing) return { title: "Listing not found · Accessibility Aggregator" };
  return {
    title: `${listing.name} · Accessibility Aggregator`,
    description: listing.description,
    openGraph: {
      title: listing.name,
      description: listing.description,
      type: "website",
      images: listing.photoUrl ? [{ url: listing.photoUrl }] : undefined,
    },
  };
}

export default async function ListingPage({ params }) {
  const { slug } = await params;
  const { listing } = await getListingBySlug(slug);
  if (!listing) notFound();

  const { listings: all } = await getAllListings();
  const related = all
    .filter((l) => l.slug !== listing.slug)
    .filter(
      (l) =>
        l.locality === listing.locality || l.category === listing.category
    )
    .slice(0, 3);

  const whenValue =
    listing.kind === "event"
      ? formatDate(listing.eventDate) ?? listing.dateLabel ?? "Confirm dates"
      : listing.address ?? listing.locality;

  const meta = [
    { label: "Type", value: listing.kind === "event" ? "Event" : "Venue" },
    { label: "Category", value: listing.category },
    {
      label: listing.kind === "event" ? "Held at" : "Locality",
      value:
        listing.kind === "event"
          ? listing.venueName ?? listing.locality
          : listing.locality,
    },
    { label: listing.kind === "event" ? "When" : "Address", value: whenValue },
  ];

  const directionsQuery = encodeURIComponent(
    `${listing.name}, ${listing.address ?? listing.locality}, Patna`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": listing.kind === "event" ? "Event" : "LocalBusiness",
    name: listing.name,
    description: listing.description,
    address: listing.address ?? listing.locality,
    ...(listing.photoUrl ? { image: listing.photoUrl } : {}),
    ...(listing.kind === "event" && listing.eventDate
      ? { startDate: listing.eventDate }
      : {}),
  };

  return (
    <div className="container detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <p className="breadcrumb">
        <Link href="/#results">All listings</Link>
        {" / "}
        <span aria-current="page">{listing.name}</span>
      </p>

      <nav className="detail-jump" aria-label="On this page">
        <a href="#accessibility">Accessibility</a>
        <a href="#directions">Directions</a>
        <a href="#suggest-correction">Suggest a correction</a>
        {related.length > 0 ? <a href="#similar">Similar places</a> : null}
      </nav>

      <p className="row-meta">
        <span className="row-kind">{listing.kind === "event" ? "Event" : "Venue"}</span>
        <span className="row-category">{listing.category} · {listing.locality}</span>
      </p>
      <h1>{listing.name}</h1>

      <div className="detail-meta">
        {meta.map((m) => (
          <div className="meta-cell" key={m.label}>
            <span className="meta-label">{m.label}</span>
            <span className="meta-value">{m.value}</span>
          </div>
        ))}
      </div>

      {listing.photoUrl ? (
        <div className="detail-photo">
          <Image
            src={listing.photoUrl}
            alt={`${listing.name} — ${listing.locality}, Patna`}
            width={1200}
            height={675}
            priority
            style={{ width: "100%", height: "auto" }}
          />
        </div>
      ) : null}

      <p className="detail-desc">{listing.description}</p>

      <div className="detail-actions no-print" id="directions">
        <a
          className="btn btn-quiet"
          href={`https://www.google.com/maps/search/?api=1&query=${directionsQuery}`}
          target="_blank"
          rel="noreferrer"
        >
          <Navigation size={18} aria-hidden="true" />
          Get directions
        </a>
        <DetailActions />
      </div>

      <section className="access-panel" id="accessibility" aria-labelledby="access-heading">
        <h2 id="access-heading">Accessibility at this place</h2>
        <p className="panel-sub">
          Each feature is stated in words. “Not recorded” means it has not been
          checked yet — it does not mean the facility is absent.
        </p>

        <ul className="feature-list">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <li key={f.key}>
                <span className="feature-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.75} />
                </span>
                <span>
                  <span className="feature-name">{f.label}</span>
                  <br />
                  <span className="feature-hint">{f.hint}</span>
                </span>
                <StatusBadge status={statusOf(listing, f.key)} />
              </li>
            );
          })}
        </ul>

        {listing.sourceNote ? (
          <p className="panel-note">
            <strong>Before you visit:</strong> {listing.sourceNote}
          </p>
        ) : null}

        <div className="verification-callout">
          {listing.verifiedAt ? (
            <>
              <strong>Verified on {listing.verifiedAt}.</strong> Confirm with
              the venue before travelling if your plans depend on it.
            </>
          ) : (
            <>
              <strong>Not yet verified.</strong> Recorded from public
              information — not yet confirmed on site.
            </>
          )}
        </div>
      </section>

      <CorrectionForm slug={listing.slug} />

      {related.length > 0 ? (
        <section className="related" id="similar" aria-labelledby="related-heading">
          <h2 id="related-heading">Nearby and similar</h2>
          <ol className="directory">
            {related.map((l, i) => (
              <ListingCard key={l.slug} listing={l} index={i} />
            ))}
          </ol>
        </section>
      ) : null}

      <p className="no-print" style={{ marginTop: 28 }}>
        <Link className="btn btn-quiet" href="/#results">Back to all listings</Link>
      </p>
    </div>
  );
}
