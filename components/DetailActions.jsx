"use client";

import { useState } from "react";
import { Link2, Printer, Check } from "lucide-react";

export default function DetailActions() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <button type="button" className="btn btn-quiet" onClick={copyLink}>
        {copied ? (
          <Check size={18} aria-hidden="true" />
        ) : (
          <Link2 size={18} aria-hidden="true" />
        )}
        {copied ? "Link copied" : "Copy link"}
      </button>
      <span className="visually-hidden" role="status">
        {copied ? "Link copied to clipboard" : ""}
      </span>
      <button
        type="button"
        className="btn btn-quiet"
        onClick={() => window.print()}
      >
        <Printer size={18} aria-hidden="true" />
        Print
      </button>
    </>
  );
}
