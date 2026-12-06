import Link from "next/link";
import Image from "next/image";
import { MapPin, CheckCircle2 } from "lucide-react";
import { availableFeatures, statusOf, FEATURES } from "../lib/features.js";

const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

export { formatDate };

export default function ListingCard({ listing, index }) {
  const available = availableFeatures(listing);
  const notChecked = FEATURES.filter(
    (f) => statusOf(listing, f.key) === "not-recorded"
  ).length;
  const dateText = formatDate(listing.eventDate) ?? listing.dateLabel;

  return (
    <li className={`directory-row${listing.photoUrl ? " has-photo" : ""}`}>
      <span className="row-badge" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      {listing.photoUrl ? (
        <span className="row-photo">
          <Image
            src={listing.photoUrl}
            alt={listing.name}
            fill
            sizes="140px"
            style={{ objectFit: "cover" }}
          />
        </span>
      ) : null}
      <div>
        <p className="row-meta">
          <span className="row-kind">{listing.kind === "event" ? "Event" : "Venue"}</span>
          <span className="row-category">{listing.category}</span>
          {dateText ? (
            <span className="row-category">· {dateText}</span>
          ) : null}
        </p>
        <h3>
          <Link href={`/listings/${listing.slug}`}>{listing.name}</Link>
        </h3>
        <p className="row-locale">
          <MapPin aria-hidden="true" />
          {listing.locality}
          {listing.venueName && listing.kind === "event"
            ? ` — held at ${listing.venueName}`
            : ""}
        </p>
        <p className="row-desc">{listing.description}</p>

        {available.length > 0 ? (
          <p className="row-features" aria-label="Recorded accessibility features">
            {available.map((f) => (
              <span key={f.key} className="status status-available">
                <CheckCircle2 aria-hidden="true" strokeWidth={2} />
                {f.label} available
              </span>
            ))}
          </p>
        ) : (
          <p className="row-none">Accessibility not recorded yet — open the listing to see what is known.</p>
        )}
        {available.length > 0 && notChecked > 0 ? (
          <p className="row-none row-notchecked">
            {notChecked} not checked yet
          </p>
        ) : null}

        <p className="row-foot">
          {listing.verifiedAt
            ? `Verified on ${listing.verifiedAt}`
            : "Verification pending"}
        </p>
      </div>
    </li>
  );
}
