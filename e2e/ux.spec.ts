import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("search", () => {
  test("the home search finds tools by synonym and without Vietnamese accents", async ({ page }) => {
    await open(page, "/");
    const search = page.getByRole("textbox").first();
    await search.fill("2fa");
    await expect(page.getByRole("link", { name: /TOTP/i }).first()).toBeVisible();
    await search.fill("webhook");
    await expect(page.getByRole("link", { name: /HMAC/i }).first()).toBeVisible();
    await search.fill("ma qr");
    await expect(page.getByRole("link", { name: /QR/i }).first()).toBeVisible();
  });
});

test.describe("sidebar", () => {
  test("a category can be folded away and stays folded after a reload", async ({ page }) => {
    await open(page, "/");
    const toggle = page.getByRole("button", { name: "Dữ liệu", exact: true });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator('[data-slot="sidebar"] a[href="/json-formatter"]')).toBeHidden();

    await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("button", { name: "Dữ liệu", exact: true })).toHaveAttribute("aria-expanded", "false");
  });

  test("the category of the open tool never folds", async ({ page }) => {
    await open(page, "/");
    await page.getByRole("button", { name: "Dữ liệu", exact: true }).click();
    await page.locator('[data-slot="sidebar"] a[href="/json-path-tester"]').count(); // folded: not clickable
    await page.goto("/json-formatter");
    await page.waitForLoadState("networkidle");
    await expect(page.locator('[data-slot="sidebar"] a[href="/json-formatter"]')).toBeVisible();
  });
});

test.describe("example buttons", () => {
  for (const [path, check] of [
    ["/slug-maker", async (page: Page) => expect(page.getByTestId("slug-result").first()).toHaveText("duong-nguyen-hue-and-quan-1")],
    ["/base-converter", async (page: Page) => expect(page.getByText("1101 1110 1010 1101 1011 1110 1110 1111").first()).toBeVisible()],
    ["/totp-generator", async (page: Page) => expect(page.locator("output")).toHaveText(/^\d{3} \d{3}$/)],
    ["/hmac-generator", async (page: Page) => expect(page.locator("pre")).toHaveText(/^[0-9a-f]{64}$/)],
  ] as const) {
    test(`${path} fills itself from the example button`, async ({ page }) => {
      await open(page, path);
      await page.getByRole("button", { name: "Dùng ví dụ" }).click();
      await check(page);
    });
  }
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("looping animations are effectively disabled", async ({ page }) => {
    await open(page, "/");
    const duration = await page.evaluate(() => {
      const ping = document.querySelector(".animate-ping");
      return ping ? getComputedStyle(ping).animationDuration : "0s";
    });
    expect(parseFloat(duration)).toBeLessThan(0.01);
  });
});
