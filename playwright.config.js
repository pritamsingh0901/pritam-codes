import { defineConfig, devices } from "@playwright/test";

// Local Windows runs can reuse the installed Edge instead of downloading
// Chromium:  $env:PW_CHANNEL = "msedge"; npm run test:e2e
const channel = process.env.PW_CHANNEL || undefined;
const externalBase = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: externalBase || "http://localhost:3101",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(channel ? { channel } : {}),
      },
    },
  ],
  // E2E runs against a production build on port 3101. Stop any `npm run dev`
  // on port 3000 first — dev and build share the .next folder.
  webServer: externalBase
    ? undefined
    : {
        command: "npm run build && npm run start -- --port 3101",
        url: "http://localhost:3101/api/health",
        reuseExistingServer: false,
        timeout: 240_000,
        env: {
          // Production mode needs an explicit password; e2e uses a throwaway one.
          ADMIN_PASSWORD: process.env.E2E_ADMIN_PASSWORD || "e2e-admin-password",
        },
      },
});
