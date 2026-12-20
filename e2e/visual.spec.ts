import { expect, test } from "@playwright/test";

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
  });
}
