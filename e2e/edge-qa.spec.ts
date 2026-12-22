import { expect, test } from "@playwright/test";

// Bugs found while trying every tool in a real browser (2026-12-22).

test("AI Tokenizer survives special markers", async ({ page }) => {
  await page.goto("/ai-tokenizer");
  await page.waitForLoadState("networkidle");
  await page.locator("main textarea").first().fill("<|endoftext|> hello");
  await page.waitForTimeout(800);
  await expect(page.getByText("Runtime Error")).toHaveCount(0);
  await expect(page.locator("main textarea").first()).toHaveValue("<|endoftext|> hello");
});

test("JSON Formatter keeps big numbers in the tree and in the formatted input", async ({ page }) => {
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");
  const input = page.locator("main textarea").first();
  await input.fill('{"id":12345678901234567890}');
  await input.press("Control+Enter");
  await expect(input).toHaveValue('{\n  "id": 12345678901234567890\n}');
  await expect(page.locator("main").getByText("12345678901234567890", { exact: true })).toBeVisible();
});

test("Cron shows the next runs on a short screen", async ({ page }) => {
  await page.setViewportSize({ width: 1528, height: 686 });
  await page.goto("/cron-visualizer");
  await page.waitForLoadState("networkidle");
  const rows = page.locator("main table").first().locator("tr");
  await rows.last().scrollIntoViewIfNeeded();
  await expect(rows.last()).toBeInViewport();
});

test("the palette ranks by name and keeps keys typed while it is loading", async ({ page }) => {
  // Hold back scripts requested after the page settled, so the dialog arrives late.
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");
  await page.route("**/*.js", async (route) => {
    await new Promise((r) => setTimeout(r, 700));
    await route.continue();
  });
  await page.keyboard.press("Control+k");
  await page.keyboard.type("mat khau");
  const search = page.locator("[role=dialog] input");
  await expect(search).toHaveValue("mat khau");
  await expect(search).toBeFocused();
  await expect(page.locator("[role=dialog] [cmdk-item]").first()).toContainText("mật khẩu");
  await page.keyboard.type(" x");
  await expect(search).toHaveValue("mat khau x");

  // A name match in a later category comes before a keyword match in an earlier one.
  await search.fill("jwt");
  await expect(page.locator("[role=dialog] [cmdk-item]").first()).toContainText("JWT");
  await expect(page.locator("[role=dialog] [cmdk-item][data-selected=true]")).toContainText("JWT");

  // Opened again, it starts empty.
  await page.keyboard.press("Escape");
  await expect(search).toHaveCount(0);
  await page.keyboard.press("Control+k");
  await expect(search).toHaveValue("");
});

test("sidebar shortcut hints do not cover the tool names", async ({ page }) => {
  await page.setViewportSize({ width: 1528, height: 732 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const overlaps = await page.evaluate(() =>
    [...document.querySelectorAll("[data-sidebar=menu-badge]")].filter((badge) => {
      const name = badge.closest("li")!.querySelector("a span")!;
      return name.getBoundingClientRect().right > badge.getBoundingClientRect().left;
    }).length
  );
  expect(overlaps).toBe(0);
});

test("JSON to Code warns when camelCase renames fields", async ({ page }) => {
  await page.goto("/json-to-code");
  await page.waitForLoadState("networkidle");
  const hint = page.getByText("Tên trường đã đổi so với JSON");
  const input = page.locator("main textarea").first();
  await input.fill('{"user_name":"a"}');
  await expect(hint).toBeVisible();
  await input.fill('{"userID":"a"}');
  await expect(hint).toBeVisible();
  await input.fill('{"userName":"a"}');
  await expect(hint).toHaveCount(0);
});

for (const path of ["/framer-motion-visualizer", "/open-graph-previewer", "/sql-explain-visualizer"]) {
  test(`${path} is not cut off on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    // No button may sit outside a box that hides its overflow without letting you scroll to it.
    const lost = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main button")]
        .filter((button) => button.getClientRects().length)
        .filter((button) => {
          for (let box = button.parentElement; box && box.tagName !== "MAIN"; box = box.parentElement) {
            const overflow = getComputedStyle(box).overflowY;
            if (/auto|scroll/.test(overflow)) return false;
            if (overflow === "hidden" && button.getBoundingClientRect().top >= box.getBoundingClientRect().bottom - 2) return true;
          }
          return false;
        })
        .map((button) => button.innerText.trim())
    );
    expect(lost).toEqual([]);
  });
}
