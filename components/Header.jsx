import Link from "next/link";
import { Accessibility } from "lucide-react";

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            <Accessibility size={24} strokeWidth={1.75} />
          </span>
          <span>
            <span className="brand-name">Accessibility Aggregator</span>
            <span className="brand-sub">Local events &amp; venues · Patna</span>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/#results">Browse listings</Link>
          <Link href="/#how-verification-works">How verification works</Link>
        </nav>
      </div>
    </header>
  );
}
