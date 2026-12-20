import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The static sweep in a11y.spec.ts only sees each page as it loads. These scans run after interaction,
// when dialogs, menus, tabs and results are on screen.

async function expectNoBlockingViolations(page: Page, include?: string) {
  // A button that has just been enabled is still fading in, and axe reads its half-faded colour as low contrast.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  let axe = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);
  if (include) axe = axe.include(include);
  const results = await axe.analyze();
  const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const summary = blocking
    .map((v) => `${v.id} [${v.impact}] x${v.nodes.length}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)
    .join("\n");
  expect(blocking, summary).toEqual([]);
}

const variants = [
  { name: "light", colorScheme: "light", viewport: undefined },
  { name: "dark", colorScheme: "dark", viewport: undefined },
  { name: "dark, phone", colorScheme: "dark", viewport: { width: 375, height: 812 } },
] as const;

for (const { name, colorScheme, viewport } of variants) {
  test.describe(`a11y after interaction (${name})`, () => {
    test.use(viewport ? { colorScheme, viewport } : { colorScheme });

    test("command palette with a pasted JWT shows suggestions", async ({ page }) => {
      await page.goto("/");
      const dialog = page.getByRole("dialog");
      // the shortcut only works once React has hydrated, so retry the key press
      await expect(async () => {
        await page.keyboard.press("Control+k");
        await expect(dialog).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 15_000 });
      await page.getByRole("combobox").fill("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc");
      await expect(dialog.getByRole("option").first()).toContainText(/JWT/);
      await expectNoBlockingViolations(page);
    });

    test("id toolkit: inspect results and generated ids", async ({ page }) => {
      await page.goto("/id-toolkit");
      await page.getByRole("button", { name: /Dùng ví dụ|Use sample|Use example/i }).click();
      await expect(page.getByRole("heading", { name: /UUID v7/ })).toBeVisible();
      await expectNoBlockingViolations(page);
      await page.getByRole("tab", { name: /Tạo ID|Generate IDs/ }).click();
      await page.getByRole("button", { name: /^(Tạo|Generate)$/ }).click();
      await expect(page.getByRole("button", { name: /Sao chép tất cả|Copy all/ })).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("color converter results", async ({ page }) => {
      await page.goto("/color-converter");
      await expect(page.getByText("blue-500")).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("ai tokenizer cost comparison tab", async ({ page }) => {
      await page.goto("/ai-tokenizer");
      await page.getByRole("textbox").first().fill("Hello world, this is a token test.");
      await page.getByRole("button", { name: /Cost Comparison|Bảng giá đa mô hình/ }).first().click();
      await expectNoBlockingViolations(page);
    });

    test("cidr calculator results and subnet list", async ({ page }) => {
      await page.goto("/cidr-calculator");
      await page.locator("#cidr-input").fill("10.20.0.0/16");
      await expect(page.getByText("10.20.255.255", { exact: true })).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("pem decoder chain check", async ({ page }) => {
      await page.goto("/pem-decoder");
      const { EXAMPLE_CERT_PEM } = await import("../src/lib/pem-decoder-utils");
      await page.locator("#pem-decoder-input").fill(EXAMPLE_CERT_PEM + "\n" + EXAMPLE_CERT_PEM);
      await expect(page.getByRole("heading", { name: /chuỗi chứng chỉ|chain check/i })).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("jwt diff result table", async ({ page }) => {
      await page.goto("/jwt-diff");
      await page.getByRole("button", { name: /Dữ liệu mẫu|Sample/ }).click();
      await expect(page.getByRole("button", { name: /Chỉ Header|Header only/ })).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("env diff result table with values shown", async ({ page }) => {
      await page.goto("/env-diff");
      await page.getByRole("button", { name: /Dữ liệu mẫu|Sample/ }).click();
      await expect(page.getByRole("note")).toBeVisible();
      await expectNoBlockingViolations(page);
      await page.getByRole("button", { name: /Hiện giá trị|Show values/ }).click();
      await expectNoBlockingViolations(page);
    });

    test("cron visualizer daylight-saving notice and zone comparison", async ({ page }) => {
      await page.goto("/cron-visualizer");
      await page.getByLabel(/Biểu thức Cron|Cron expression/).fill("30 2 * * *");
      await page.getByRole("combobox", { name: /Biểu thức viết theo múi giờ|Expression is written in time zone/ }).click();
      await page.getByRole("option", { name: /America\/New_York/ }).click();
      await expect(page.getByRole("note")).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("open in… menu on the json formatter", async ({ page }) => {
      await page.goto("/json-formatter");
      await page.getByRole("textbox").first().fill('{"a":1}');
      await page.getByRole("button", { name: /Mở trong|Open in/ }).click();
      await expect(page.getByRole("menuitem").first()).toBeVisible();
      await expectNoBlockingViolations(page);
    });
  });
}
