import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Unit tests only — browser tests live in tests/e2e (Playwright).
    include: ["tests/*.test.js"],
    environment: "node",
  },
});
