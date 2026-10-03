import { devices, expect, test } from "@playwright/test";
import { toolsRegistry } from "../src/lib/tools-registry";

// A phone-sized viewport (Pixel 7, touch + mobile UA). Layout bugs here are invisible in the desktop-sized suites.
test.use({ ...devices["Pixel 7"] });

const routes = ["/", ...toolsRegistry.map((t) => t.href)];

for (const route of routes) {
  test(`mobile: ${route} renders without errors or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !/favicon|Failed to load resource/i.test(m.text())) errors.push(m.text());
    });

    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1").first()).toBeVisible();

    // The app scrolls inside a container (body is overflow-hidden), so measure the page and that container.
    const overflow = await page.evaluate(() => {
      // Only the page-level scrollers: intentional x-scroll areas (wide tables, code) live deeper in the tree.
      const appScroller = document.querySelector<HTMLElement>('[data-slot="sidebar-inset"] > div.overflow-auto');
      const scrollers = [document.documentElement, document.body, ...(appScroller ? [appScroller] : [])];
      return scrollers
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} scrollW=${el.scrollWidth} clientW=${el.clientWidth}`);
    });
    expect(overflow, `horizontal overflow:\n${overflow.join("\n")}`).toEqual([]);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("mobile: the sidebar opens as a sheet and navigates", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Toggle Sidebar/i }).first().click();
  await expect(page.getByRole("link", { name: /Kiểm tra JSON|JSON/ }).first()).toBeVisible();
});
