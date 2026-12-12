import { expect, test } from "@playwright/test";

test("landing page opens the demo workspace without a delayed login redirect", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your Personal AI Operating Layer" })).toBeVisible();
  await page.getByRole("link", { name: "Get started" }).first().click();
  await page.getByRole("button", { name: "Continue in demo mode" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: "Welcome to ORBIT" })).toBeVisible();

  await page.waitForTimeout(15_000);
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("button", { name: "Exit demo" })).toBeVisible();
});

test("Studio diagram node opens its Inspector", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue in demo mode" }).click();
  await page.getByRole("link", { name: "Visual Learning", exact: true }).click();
  await page.getByRole("button", { name: "Use list view" }).click();
  const diagram = page.getByRole("region", { name: "Architecture diagram" });
  await diagram.getByRole("button", { name: /Users/ }).click();
  await expect(page.getByRole("region", { name: "Inspector" })).toContainText("Request origin");
  await expect(page.getByRole("region", { name: "Inspector" })).toContainText("CDN / edge cache");
});

test("public landing fits a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your Personal AI Operating Layer" })).toBeVisible();
  const documentWidth = await page.locator("body").evaluate((body) => body.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(360);
});
