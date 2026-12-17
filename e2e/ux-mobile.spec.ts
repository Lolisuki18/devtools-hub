import { devices, expect, test, type Page } from "@playwright/test";

// Touch-screen checks for the phone-specific UX (first-screen search, tappable controls, result order).
test.use({ ...devices["Pixel 7"] });

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test("the tool search is visible on the first screen of the home page", async ({ page }) => {
  await open(page, "/");
  const box = await page.getByRole("textbox").first().boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  expect(box!.y + box!.height, "search box must start above the fold").toBeLessThanOrEqual(viewport!.height);
});

test("buttons and radio options are at least 40px tall on touch screens", async ({ page }) => {
  await open(page, "/base-converter");
  const heights = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main [data-slot="button"], main [role="radio"]')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ name: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 20), h: Math.round(el.getBoundingClientRect().height) }))
      .filter((e) => e.h < 40)
  );
  expect(heights).toEqual([]);
});

test("the result is reachable without scrolling past secondary options (base-converter)", async ({ page }) => {
  await open(page, "/base-converter");
  await page.locator("#base-input").fill("255");
  const result = page.getByText("1111 1111").first();
  await expect(result).toBeVisible();
  const resultY = (await result.boundingBox())!.y;
  const patternY = (await page.locator("#base-pattern").boundingBox())!.y;
  expect(resultY, "bit-pattern tool must come after the results").toBeLessThan(patternY);
});
