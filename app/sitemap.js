import { getAllListings } from "../lib/listings.js";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://example.vercel.app";

export default async function sitemap() {
  const { listings } = await getAllListings();
  return [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    ...listings.map((l) => ({
      url: `${baseUrl}/listings/${l.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
