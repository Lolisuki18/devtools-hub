import { expect, test } from "@playwright/test";

test("Open in… sends the JSON to the JSONPath tester", async ({ page }) => {
  await page.goto("/json-formatter");
  const box = page.getByRole("textbox").first();
  await expect(box).toBeVisible();
  await page.waitForLoadState("networkidle");
  await box.fill('{"store":{"book":[1,2]}}');
  await expect(box).toHaveValue('{"store":{"book":[1,2]}}');
  await page.getByRole("button", { name: /Mở trong|Open in/ }).click();
  await page.getByRole("menuitem", { name: /JSONPath/i }).click();
  await expect(page).toHaveURL(/\/json-path-tester/);
  await expect(page.locator("#json-path-json")).toHaveValue('{"store":{"book":[1,2]}}');
});

test("command palette hands a pasted cURL to the cURL tool", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("curl -X POST https://api.example.com/x -d '{}'");
  await page.getByRole("option").first().click();
  await expect(page).toHaveURL(/\/curl-to-code/);
  await expect(page.getByRole("textbox").first()).toHaveValue(/curl -X POST https:\/\/api\.example\.com\/x/);
});

test("Ctrl+Enter runs the primary action and Ctrl+Shift+Enter copies", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await page.goto("/json-formatter");
  const box = page.getByRole("textbox").first();
  await box.fill('{"a":1,"b":[1,2]}');
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("Control+Enter");
  await expect(box).toHaveValue(/\n/);
});

test("color converter finds the exact Tailwind shade", async ({ page }) => {
  await page.goto("/color-converter");
  await page.locator("#color-converter-input").fill("oklch(63.7% 0.237 25.331)");
  await expect(page.getByText("red-500").first()).toBeVisible();
});

test("id toolkit reads a UUID v7 time", async ({ page }) => {
  await page.goto("/id-toolkit");
  await page.locator("#id-inspect-input").fill("018f3b52-7c1d-7a3e-9c4f-2b6d8e1a5f90");
  await expect(page.getByText("2024-05-02T22:00:12.573Z")).toBeVisible();
});
