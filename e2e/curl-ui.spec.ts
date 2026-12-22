import { expect, test } from "@playwright/test";

test("cURL summary masks the token in Headers too, lists -F fields and stays inside its card", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto("/curl-to-code");
  await page.waitForLoadState("networkidle");
  const input = page.locator("textarea").first();
  await input.fill(`curl -kL -X POST 'https://a.example/upload?x=1' -H 'Authorization: Bearer secret_token_12345' -F 'file=@./report.pdf' -F 'bucket=exports'`);

  await expect(page.getByText("Multipart Form-Data (2):")).toBeAttached();
  await expect(page.getByText("Tự động đi theo chuyển hướng (-L / --location)")).toBeAttached();
  const header = page.getByText("Authorization:", { exact: true }).locator("..");
  await expect(header).not.toContainText("secret_token");
  await page.getByTitle("Hiện toàn bộ token").click();
  await expect(header).toContainText("Bearer secret_token_12345");

  // The scrolling summary must end above the bottom edge of the card that holds it.
  const gap = await page.getByText("Multipart Form-Data (2):").evaluate((el) => {
    const panel = el.closest(".overflow-auto")!;
    return panel.parentElement!.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
});

test("the sidebar shows either the star or the shortcut, never both", async ({ page }) => {
  await page.goto("/curl-to-code");
  await page.waitForLoadState("networkidle");
  const item = page.locator('[data-sidebar="menu-item"]').filter({ has: page.locator('a[href="/json-to-code"]') }).first();
  const badge = item.locator('[data-sidebar="menu-badge"]');
  await expect(badge).toHaveCSS("opacity", "1");
  await item.locator("a").focus();
  await expect(item.locator('[data-sidebar="menu-action"]')).toHaveCSS("opacity", "1");
  await expect(badge).toHaveCSS("opacity", "0");
});

test("on a phone the cURL summary keeps its full height", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/curl-to-code");
  await page.waitForLoadState("networkidle");
  const panel = page.getByText("Query Parameters:").locator("xpath=ancestor::div[contains(@class,'overflow-auto')][1]");
  expect((await panel.boundingBox())!.height).toBeGreaterThan(150);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
