import { describe, it, expect, beforeAll } from "vitest";

let auth;
beforeAll(async () => {
  process.env.ADMIN_SECRET = "test-secret";
  process.env.ADMIN_PASSWORD = "correct-horse";
  auth = await import("../lib/auth.js");
});

describe("admin auth", () => {
  it("accepts the configured password and rejects others", () => {
    expect(auth.checkPassword("correct-horse")).toBe(true);
    expect(auth.checkPassword("wrong")).toBe(false);
    expect(auth.checkPassword("")).toBe(false);
    expect(auth.checkPassword(undefined)).toBe(false);
  });

  it("session token round-trips", () => {
    const token = auth.createSessionToken();
    expect(auth.verifySessionToken(token)).toBe(true);
  });

  it("rejects tampered tokens", () => {
    const token = auth.createSessionToken();
    const tampered = `${token.slice(0, -2)}xx`;
    expect(auth.verifySessionToken(tampered)).toBe(false);
    expect(auth.verifySessionToken("garbage")).toBe(false);
    expect(auth.verifySessionToken("")).toBe(false);
  });
});
