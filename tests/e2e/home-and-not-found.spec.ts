import { expect, test } from "@playwright/test";

test.describe("Mini Bio Page", () => {
  test("home page renders the primary landing experience", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/$/, { timeout: 20_000 });
    await expect(page.getByText("shipped by moonshift")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("h1")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("the idea")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("what ships next")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("auth + database wired via Better Auth + Drizzle")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("api routes extend from")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("owned repo, owned URL, owned launch")).toBeVisible({
      timeout: 20_000,
    });

    const moonshiftLink = page.getByRole("link", { name: "Moonshift on OpenCode" });
    await expect(moonshiftLink).toBeVisible({ timeout: 20_000 });
    await expect(moonshiftLink).toHaveAttribute(
      "href",
      "https://github.com/HarjjotSinghh/moonshift-opencode"
    );
  });

  test("invalid public profile route shows not found state", async ({ page }) => {
    await page.goto("/u/nonexistent-user");

    await expect(page).toHaveURL(/\/u\/nonexistent-user$/, { timeout: 20_000 });
    await expect(page.locator("body")).toContainText(/404|not found|could not be found/i, {
      timeout: 20_000,
    });
  });
});