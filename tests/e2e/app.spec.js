import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home lists venues and hero search filters by keyword", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Find a place to go/ })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Bihar Museum" })).toBeVisible();

  await page.getByLabel("Search venues and events").fill("museum");
  await page.getByRole("search").getByRole("button", { name: "Search" }).click();

  await expect(page.getByRole("link", { name: "Bihar Museum" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Eco Park (Rajdhani Vatika)" })).toBeHidden();
});

test("accessibility filter: lift keeps only recorded-available places", async ({ page }) => {
  await page.goto("/?feature=lift#results");
  await expect(page.getByRole("link", { name: "Patna Central Mall" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Bihar Museum" })).toBeHidden();
  await expect(page.locator(".chip-row")).toContainText("Lift / elevator");
});

test("detail page states statuses in words and links to directions", async ({ page }) => {
  await page.goto("/listings/bihar-museum");
  await expect(
    page.getByRole("heading", { name: "Accessibility at this place" })
  ).toBeVisible();
  await expect(page.getByText("Not recorded").first()).toBeVisible();

  const directions = page.getByRole("link", { name: "Get directions" });
  await expect(directions).toHaveAttribute(
    "href",
    /google\.com\/maps\/search/
  );
});

test("correction suggestion can be submitted", async ({ page }) => {
  await page.goto("/listings/bihar-museum");
  await page.getByLabel("Your suggestion").fill(
    "E2E test suggestion: please verify the museum entrance steps."
  );
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await expect(page.getByRole("heading", { name: "Thank you" })).toBeVisible();
  await expect(page.getByText(/recorded for the organisers/)).toBeVisible();
});

test("admin login rejects a wrong password", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Admin password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".form-alert")).toContainText("Incorrect password");
});

test("empty filter result shows closest matches instead of a dead end", async ({ page }) => {
  // Step-free matches 8 places, ramp matches none yet: combined = 0 results,
  // but the step-free places are genuine closest matches.
  await page.goto("/?feature=stepFreeEntry&feature=ramp#results");
  await expect(page.getByRole("heading", { name: "No listings match that search yet" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Closest matches" })).toBeVisible();
});

test("detail page has jump nav, verification callout, and copy/print actions", async ({ page }) => {
  await page.goto("/listings/bihar-museum");
  const jumpNav = page.getByRole("navigation", { name: "On this page" });
  await expect(jumpNav.getByRole("link", { name: "Accessibility" })).toBeVisible();
  await expect(page.getByText("Not yet verified.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
});

test("mobile filters collapse behind a toggle", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#results");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500); // allow hydration before clicking
  const toggle = page.locator(".filters-toggle");
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Verified listings only")).toBeVisible();
});

async function expectNoSeriousAxe(page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((v) =>
    ["serious", "critical"].includes(v.impact)
  );
  expect(serious).toEqual([]);
}

test("home page has no serious axe violations", async ({ page }) => {
  await page.goto("/");
  await expectNoSeriousAxe(page);
});

test("detail page has no serious axe violations", async ({ page }) => {
  await page.goto("/listings/bihar-museum");
  await expectNoSeriousAxe(page);
});
