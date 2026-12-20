import { expect, test, type Page } from "@playwright/test";

// Visual regression for pages whose content is deterministic (no clocks, randomness or network).
// Baselines are per-platform (see playwright snapshot naming): refresh them with `npm run test:e2e:visual -- --update-snapshots`,
// or run the "Update visual baselines" GitHub workflow to produce the Linux ones CI compares against.
const PAGES = [
  { name: "home", path: "/" },
  { name: "json-formatter", path: "/json-formatter" },
  { name: "regex-tester", path: "/regex-tester" },
  { name: "contrast-checker", path: "/contrast-checker" },
  { name: "chmod-calculator", path: "/chmod-calculator" },
  { name: "unit-converter", path: "/unit-converter" },
  { name: "json-diff", path: "/json-diff" },
  { name: "url-parser", path: "/url-parser" },
  { name: "case-converter", path: "/case-converter" },
  { name: "json-path-tester", path: "/json-path-tester" },
  { name: "pem-decoder", path: "/pem-decoder" },
  { name: "qr-code-generator", path: "/qr-code-generator" },
  { name: "qr-code-reader", path: "/qr-code-reader" },
  { name: "jwt-diff", path: "/jwt-diff" },
  { name: "json-csv-converter", path: "/json-csv-converter" },
  { name: "env-json-converter", path: "/env-json-converter" },
  { name: "env-diff", path: "/env-diff" },
];

// Modes and results that only exist after a click. Pages whose result depends on the clock (a token\'s time left,
// the next cron runs) are left out, or only the part that does not move is captured.
const STATES: { name: string; path: string; prepare: (page: Page) => Promise<void>; region?: (page: Page) => ReturnType<Page["locator"]> }[] = [
  {
    name: "env-diff-matrix",
    path: "/env-diff",
    prepare: async (page) => {
      await page.getByRole("button", { name: "Nhiều môi trường" }).click();
      await page.getByRole("button", { name: "Dữ liệu mẫu" }).click();
    },
  },
  {
    name: "env-diff-example",
    path: "/env-diff",
    prepare: async (page) => {
      await page.getByRole("button", { name: "Tạo .env.example" }).click();
      await page.getByRole("button", { name: "Dữ liệu mẫu" }).click();
    },
  },
  {
    name: "cron-export",
    path: "/cron-visualizer",
    prepare: async (page) => {
      await page.getByLabel("Biểu thức Cron").fill("*/2 * * * *");
    },
    region: (page) => page.getByRole("region", { name: "Dùng lịch này trong CI, Kubernetes, Quartz và AWS" }),
  },
];

test.use({ viewport: { width: 1280, height: 800 } });

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`visual (${colorScheme})`, () => {
    test.use({ colorScheme });

    for (const { name, path } of PAGES) {
      test(name, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => document.fonts.ready); // web fonts must be loaded or text metrics shift
        // Next.js dev/prod toasts and the sidebar footer version are stable, but caret blink and focus rings are not.
        await page.addStyleTag({ content: "*{caret-color:transparent!important}" });
        await expect(page).toHaveScreenshot(`${name}-${colorScheme}.png`, {
          animations: "disabled",
          maxDiffPixelRatio: 0.01,
        });
      });
    }

    for (const { name, path, prepare, region } of STATES) {
      test(name, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => document.fonts.ready);
        await page.addStyleTag({ content: "*{caret-color:transparent!important}" });
        await prepare(page);
        const target = region ? region(page) : page;
        await expect(target).toHaveScreenshot(`${name}-${colorScheme}.png`, { animations: "disabled", maxDiffPixelRatio: 0.01 });
      });
    }
  });
}
