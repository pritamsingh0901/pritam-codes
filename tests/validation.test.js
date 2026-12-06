import { describe, it, expect } from "vitest";
import {
  slugify,
  validateListing,
  validateCorrection,
} from "../lib/validation.js";

describe("slugify", () => {
  it("makes url-safe slugs", () => {
    expect(slugify("Patna Museum & Art Gallery!")).toBe(
      "patna-museum-and-art-gallery"
    );
    expect(slugify("  --Hello   World-- ")).toBe("hello-world");
    expect(slugify("")).toBe("listing");
  });
});

describe("validateListing", () => {
  it("reports required fields", () => {
    const { ok, errors } = validateListing({});
    expect(ok).toBe(false);
    expect(errors.name).toBeTruthy();
    expect(errors.category).toBeTruthy();
    expect(errors.locality).toBeTruthy();
    expect(errors.description).toBeTruthy();
  });

  it("normalises a valid payload and defaults unknown features", () => {
    const { ok, value } = validateListing({
      name: "  Test Venue ",
      category: "Museum",
      locality: "Patna",
      description: "Desc",
      features: { lift: "available" },
    });
    expect(ok).toBe(true);
    expect(value.name).toBe("Test Venue");
    expect(value.features.lift).toBe("available");
    expect(value.features.ramp).toBe("not-recorded");
    expect(value.verifiedAt).toBeNull();
  });

  it("rejects invalid dates and photo URLs", () => {
    const { ok, errors } = validateListing({
      name: "X",
      category: "Y",
      locality: "Z",
      description: "D",
      verifiedAt: "01-11-2026",
      photoUrl: "not a url",
    });
    expect(ok).toBe(false);
    expect(errors.verifiedAt).toBeTruthy();
    expect(errors.photoUrl).toBeTruthy();
  });
});

describe("validateCorrection", () => {
  it("needs a minimum-length message", () => {
    const { ok, errors } = validateCorrection({
      listingSlug: "bihar-museum",
      message: "short",
    });
    expect(ok).toBe(false);
    expect(errors.message).toBeTruthy();
  });

  it("accepts a proper suggestion", () => {
    const { ok } = validateCorrection({
      listingSlug: "bihar-museum",
      category: "accessibility",
      message: "There is a ramp at the side entry now.",
    });
    expect(ok).toBe(true);
  });
});
