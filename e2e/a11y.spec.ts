import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { toolsRegistry } from "../src/lib/tools-registry";

// Rules we deliberately do not gate on; each entry needs a written reason.
const KNOWN_ISSUES: string[] = [];

// Areas whose colours are user-generated (the theme builder previews arbitrary palettes), so contrast is not ours to fix.
const EXCLUDED = ["[data-theme-preview]"];

const routes = ["/", ...toolsRegistry.map((t) => t.href)];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`a11y (${colorScheme} theme)`, () => {
    test.use({ colorScheme });

    for (const route of routes) {
      test(`${route} has no serious or critical WCAG A/AA violations`, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        // Colours are read mid-transition otherwise: a fading element gives a false contrast hit.
        await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
        let axe = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).disableRules(KNOWN_ISSUES);
        for (const selector of EXCLUDED) axe = axe.exclude(selector);
        const results = await axe.analyze();
        const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        const summary = blocking
          .map((v) => `${v.id} [${v.impact}] x${v.nodes.length}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)
          .join("\n");
        expect(blocking, summary).toEqual([]);
      });
    }
  });
}
