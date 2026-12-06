import { describe, it, expect } from "vitest";
import { filterListings, facetCounts } from "../lib/listings.js";

const UNKNOWN = {
  stepFreeEntry: "not-recorded",
  ramp: "not-recorded",
  lift: "not-recorded",
  inclusiveSeating: "not-recorded",
  accessibleParking: "not-recorded",
};

const L = (slug, features = {}, extra = {}) => ({
  slug,
  kind: "venue",
  name: slug,
  category: "Museum",
  locality: "Patna",
  address: "",
  description: "A place in the city",
  venueName: null,
  dateLabel: null,
  eventDate: null,
  verifiedAt: null,
  sourceNote: null,
  photoUrl: null,
  sortOrder: 1,
  features: { ...UNKNOWN, ...features },
  ...extra,
});

describe("filterListings", () => {
  it("feature filter requires recorded available, not just not-recorded", () => {
    const list = [
      L("has-lift", { lift: "available" }),
      L("unknown-lift"),
      L("no-lift", { lift: "not-available" }),
    ];
    const out = filterListings(list, { features: ["lift"] });
    expect(out.map((l) => l.slug)).toEqual(["has-lift"]);
  });

  it("synonym: 'elevator' matches a recorded lift", () => {
    const list = [L("mall", { lift: "available" }), L("hall")];
    const out = filterListings(list, { q: "elevator" });
    expect(out.map((l) => l.slug)).toEqual(["mall"]);
  });

  it("synonym: 'wheelchair' matches step-free entry", () => {
    const list = [L("park", { stepFreeEntry: "available" }), L("museum")];
    const out = filterListings(list, { q: "wheelchair" });
    expect(out.map((l) => l.slug)).toEqual(["park"]);
  });

  it("verifiedOnly keeps only listings with a verified date", () => {
    const list = [
      L("pending"),
      L("done", {}, { verifiedAt: "2026-11-01" }),
    ];
    const out = filterListings(list, { verifiedOnly: true });
    expect(out.map((l) => l.slug)).toEqual(["done"]);
  });

  it("default sort puts verified listings first", () => {
    const list = [
      L("early", {}, { sortOrder: 1 }),
      L("checked", {}, { sortOrder: 9, verifiedAt: "2026-11-01" }),
    ];
    const out = filterListings(list, {});
    expect(out.map((l) => l.slug)).toEqual(["checked", "early"]);
  });

  it("sort=az orders by name", () => {
    const list = [L("zebra"), L("apple"), L("mango")];
    const out = filterListings(list, { sort: "az" });
    expect(out.map((l) => l.slug)).toEqual(["apple", "mango", "zebra"]);
  });

  it("past events are excluded, future events kept", () => {
    const list = [
      L("past", {}, { kind: "event", eventDate: "2000-01-01" }),
      L("future", {}, { kind: "event", eventDate: "2999-01-01" }),
      L("always", {}, { kind: "event", eventDate: null }),
    ];
    const out = filterListings(list, {});
    expect(out.map((l) => l.slug)).toEqual(["future", "always"]);
  });

  it("keyword search requires every term to match", () => {
    const list = [L("alpha"), L("alpha-beta")];
    list[1].description = "beta place";
    const out = filterListings(list, { q: "alpha beta" });
    expect(out.map((l) => l.slug)).toEqual(["alpha-beta"]);
  });
});

describe("facetCounts", () => {
  it("counts available per feature", () => {
    const list = [
      L("a", { lift: "available", ramp: "available" }),
      L("b", { lift: "available" }),
      L("c"),
    ];
    const counts = facetCounts(list);
    expect(counts.lift).toBe(2);
    expect(counts.ramp).toBe(1);
    expect(counts.stepFreeEntry).toBe(0);
  });
});
