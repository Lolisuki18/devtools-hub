import { expect, test, type Page } from "@playwright/test";
import { toolsRegistry } from "../src/lib/tools-registry";

const ERROR_BOUNDARY_TEXT = "Verdbench Error Boundary";

// Console noise that is not an app bug (e.g. optional model downloads blocked offline).
const IGNORED_CONSOLE = [/favicon/i, /Failed to load resource/i];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (IGNORED_CONSOLE.some((re) => re.test(text))) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

async function expectHealthy(page: Page, errors: string[]) {
  await expect(page.getByText(ERROR_BOUNDARY_TEXT)).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
}

test.describe("every tool route", () => {
  for (const tool of toolsRegistry) {
    test(`${tool.id} renders and its menus open without errors`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(tool.href);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");

      // Open every dropdown menu trigger on the page (catches Base UI context errors).
      const triggers = page.locator('[aria-haspopup="menu"]');
      const count = await triggers.count();
      for (let i = 0; i < count; i++) {
        const trigger = triggers.nth(i);
        if (!(await trigger.isVisible()) || !(await trigger.isEnabled())) continue;
        await trigger.click();
        await page.waitForTimeout(150);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(100);
      }

      await expectHealthy(page, errors);
    });
  }
});

test.describe("site pages", () => {
  for (const path of ["/", "/about", "/changelog", "/shortcuts", "/privacy-policy", "/verify-privacy", "/terms"]) {
    test(`${path} renders`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      await expect(page.locator("body")).toBeVisible();
      await page.waitForLoadState("networkidle");
      await expectHealthy(page, errors);
    });
  }
});

test("share link restores tool state from the URL hash", async ({ page }) => {
  const errors = trackErrors(page);
  const state = { rawInput: "1700000000" };
  const encoded = Buffer.from(JSON.stringify(state)).toString("base64url");
  await page.goto(`/timestamp-converter#s=${encoded}`);
  await expect(page.locator('input[type="text"]').first()).toHaveValue("1700000000");
  await expectHealthy(page, errors);
});

test("favorites persist and appear in the command palette", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/json-formatter");
  await page.locator('[data-sidebar="menu-action"]').first().click({ force: true });
  await page.reload();
  await expect(page.locator('[data-sidebar="group-label"]').first()).toBeVisible();
  // After a reload the shortcut listener only exists once React has hydrated, so retry the key press until it opens.
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await expectHealthy(page, errors);
});

test("share button copies a compressed link that restores the state", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = trackErrors(page);
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");
  const payload = JSON.stringify({ message: "xin chào ".repeat(200), n: [1, 2, 3] });
  await page.locator("textarea").first().fill(payload);
  await page.getByRole("button", { name: /Chia sẻ|Share/ }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain("#z=");
  expect(link.length).toBeLessThan(payload.length);

  await page.goto("about:blank");
  await page.goto(link);
  await expect(page.locator("textarea").first()).toHaveValue(payload);
  await expectHealthy(page, errors);
});
test("tool input is remembered across reloads and can be cleared", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/markdown-editor");
  await page.waitForLoadState("networkidle");
  await page.locator("textarea").first().fill("# remembered heading");
  await page.waitForTimeout(900); // persistence is debounced
  await page.goto("about:blank");
  await page.goto("/markdown-editor");
  await expect(page.locator("textarea").first()).toHaveValue("# remembered heading");
  await expectHealthy(page, errors);

  await page.getByRole("button", { name: /Xóa dữ liệu lưu|Clear saved data/ }).click();
  await page.goto("about:blank");
  await page.goto("/markdown-editor");
  await expect(page.locator("textarea").first()).not.toHaveValue("# remembered heading");
});
test("app works offline after the service worker has cached it", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // Wait for the worker to be active and for the tool pages to be pre-cached.
  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          if (!reg?.active) return false;
          const cache = await caches.open("verdbench-pages-v2");
          return Boolean(await cache.match("/json-formatter")) && Boolean(await cache.match("/timestamp-converter")) && Boolean(await cache.match("/offline.html"));
        }),
      { timeout: 30_000 }
    )
    .toBe(true);

  await page.reload(); // let the active worker control this page and cache its static assets
  await page.waitForLoadState("networkidle");

  await context.setOffline(true);
  await page.goto("/json-formatter");
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.locator("textarea").first()).toBeVisible();

  // A page that was never cached falls back to the offline page (or home) instead of the browser error screen.
  await page.goto("/never-visited-route-xyz");
  await expect(page.locator("body")).not.toContainText("ERR_INTERNET_DISCONNECTED");
  await context.setOffline(false);
});
test("a tool page that was never opened still works offline", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // The worker caches the page and every script it needs; wait until all of them are stored.
  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          if (!reg?.active) return false;
          const pages = await caches.open("verdbench-pages-v2");
          const cached = await pages.match("/text-stats");
          if (!cached) return false;
          const html = await cached.text();
          const assets = await caches.open("verdbench-static-v2");
          const urls = [...new Set(html.match(/static\/(?:chunks|css|media)\/[A-Za-z0-9_.~%-]+\.(?:js|css|woff2?)/g) ?? [])].map((m) => "/_next/" + m);
          for (const u of urls) if (!(await assets.match(u))) return false;
          return urls.length > 0;
        }),
      { timeout: 60_000 }
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/text-stats");
  // Typing only produces a count when the page has hydrated, so this fails if its scripts were not cached.
  await page.locator("#text-stats-input").fill("one two three");
  await expect(page.getByTestId("stat-words")).toHaveText("3");
  await context.setOffline(false);
});
test.describe("new tools behave", () => {
  test("chmod: octal and symbolic stay in sync", async ({ page }) => {
    await page.goto("/chmod-calculator");
    await page.waitForLoadState("networkidle");
    await page.locator("#chmod-octal").fill("755");
    await expect(page.locator("#chmod-symbolic")).toHaveValue("rwxr-xr-x");
    await expect(page.locator("code", { hasText: "chmod 755 file.txt" })).toBeVisible();
    await page.locator("#chmod-symbolic").fill("rw-------");
    await expect(page.locator("code", { hasText: "chmod 600 file.txt" })).toBeVisible();
  });

  test("json-diff lists structural changes by path", async ({ page }) => {
    await page.goto("/json-diff");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("$.scripts.test", { exact: true })).toBeVisible();
    await expect(page.getByText("$.license", { exact: true })).toBeVisible();
    await page.locator("#diff-right").fill("{ not json");
    await expect(page.getByText(/JSON bên phải không hợp lệ/)).toBeVisible();
  });

  test("unit-converter converts bases, bytes and colours", async ({ page }) => {
    await page.goto("/unit-converter");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("0xFF")).toBeVisible();
    await page.getByRole("tab", { name: /Dung lượng|Byte/ }).click();
    await expect(page.getByText("1073741824", { exact: true }).first()).toBeVisible();
    await page.getByRole("tab", { name: /Màu sắc|Colour/ }).click();
    await expect(page.getByText("rgb(59, 130, 246)")).toBeVisible();
  });

  test("cron-generator builds an expression from the pickers", async ({ page }) => {
    await page.goto("/cron-generator");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Giờ hành chính/ }).click();
    await expect(page.locator("code", { hasText: "0 9-17 * * 1-5" }).first()).toBeVisible();
  });

  test("url-parser edits query params and rebuilds the URL", async ({ page }) => {
    await page.goto("/url-parser");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Thêm tham số/ }).click();
    await expect(page.locator("#url-input")).toHaveValue(/key=/);
    await expect(page.getByText("api.example.com").first()).toBeVisible();
  });
});
test.describe("migrated tool strings follow the language setting", () => {
  test("db-pk-calculator shows Vietnamese by default and English when selected", async ({ page }) => {
    await page.goto("/db-pk-calculator");
    await expect(page.getByText("Tham số Cấu hình Cơ sở Dữ liệu")).toBeVisible();

    await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
    await page.goto("/db-pk-calculator");
    await expect(page.getByText("Database Simulation Parameters")).toBeVisible();
    await expect(page.getByText("Tham số Cấu hình Cơ sở Dữ liệu")).toHaveCount(0);
  });
});