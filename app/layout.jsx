import { Oswald, Public_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";

// Fonts are self-hosted by next/font and exposed as CSS variables used by
// the design tokens in globals.css (--font-sans, --font-board, --font-mono).
const boardFont = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-board",
  display: "swap",
});
const sans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "Accessibility Aggregator — Local events & venues in Patna",
  description:
    "Search local events and venues in Patna and read their recorded accessibility — step-free entry, ramps, lifts, inclusive seating and parking — before you visit.",
  openGraph: {
    title: "Accessibility Aggregator — Patna",
    description:
      "Local events and venues with accessibility recorded in plain words, before you visit.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${boardFont.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to listings
        </a>
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
