import { expect, test, type Page } from "@playwright/test";

import { toolsRegistry } from "../src/lib/tools-registry";

// These tools show Vietnamese sample data (the visitor can edit it), so only their controls are checked.
const VIETNAMESE_SAMPLES = ["regex-tester", "open-graph-previewer", "jwt-decoder", "ef-core-to-sql"];

/** Visible Vietnamese text in the tool, outside its documentation and its input boxes. */
function vietnameseText(page: Page, controlsOnly: boolean) {
  return page.evaluate((controls) => {
    const letters = /[ăđơưĂĐƠƯạ-ỹẠ-Ỹ]/;
    const found: string[] = [];
    const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      const box = node.parentElement!;
      if (!letters.test(node.data) || box.closest("script, style, textarea, pre, code, #documentation")) continue;
      if (controls && !box.closest("button, label, option, [role=tab]")) continue;
      if (box.tagName === "OPTION" || box.getClientRects().length) found.push(node.data.trim());
    }
    for (const el of document.querySelectorAll("main :is([title], [aria-label], [placeholder])")) {
      if (el.closest("#documentation")) continue;
      for (const name of ["title", "aria-label", "placeholder"]) {
        const value = el.getAttribute(name);
        if (value && letters.test(value)) found.push(`${name}: ${value}`);
      }
    }
    return found;
  }, controlsOnly);
}

for (const tool of toolsRegistry.filter((t) => t.id !== "slug-maker")) { // its samples are Vietnamese on purpose
  test(`${tool.href} has no Vietnamese left in the English interface`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
    await page.goto(tool.href);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect.poll(() => vietnameseText(page, VIETNAMESE_SAMPLES.includes(tool.id))).toEqual([]);
  });
}

test("the regex tabs are in English", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
  await page.goto("/regex-tester");
  await page.getByRole("button", { name: /Explanation/ }).click();
  await expect(page.getByText("Every token, quantifier and group")).toBeVisible();
  await page.getByRole("button", { name: /Presets/ }).click();
  await expect(page.getByText("Pick a preset below")).toBeVisible();
  await page.getByRole("button", { name: /^Replace/ }).click();
  await expect(page.getByText("to insert the match")).toBeVisible();
});
