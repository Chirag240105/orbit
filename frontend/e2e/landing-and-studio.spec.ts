import { expect, test } from "@playwright/test";

test("landing page and demo login stay signed in without a delayed redirect", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your Personal AI Operating Layer" })).toBeVisible();
  await page.getByRole("link", { name: "Log in" }).first().click();
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

  await page.waitForTimeout(15_000);
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});

test("Studio diagram node opens its Inspector", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("link", { name: "Visual Learning", exact: true }).click();
  await page.getByRole("button", { name: "Use list view" }).click();
  const diagram = page.getByRole("region", { name: "Architecture diagram" });
  await diagram.getByRole("button", { name: /Chat user/ }).click();
  await expect(page.getByRole("region", { name: "Inspector" })).toContainText("Chat user");
  await expect(page.getByRole("region", { name: "Inspector" })).toContainText("Chat app");
});

test("public landing fits a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your Personal AI Operating Layer" })).toBeVisible();
  const documentWidth = await page.locator("body").evaluate((body) => body.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(360);
});
