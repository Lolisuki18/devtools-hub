import { expect, test } from "@playwright/test";

// A Vietnamese page must not show a parser's English error. For each tool below a wrong input is typed and every
// place the page reports a problem (alerts, red text) is read. A case whose input box is not found, or which shows
// no error at all, fails too, so a changed layout cannot make the check pass by looking at nothing.
const ENGLISH_ERROR_WORDS =
  /\b(Unexpected|Expected|Invalid|Unterminated|Truncated|Unrecognized|Cannot|Failed|must be|must have|is not|are not|not supported|not valid|is missing|Missing|Enter an?|Use a|Please)\b/;

const cases: { path: string; input: string; text: string; report?: string }[] = [
  { path: "/json-formatter", input: "textarea", text: '{"a":["a","b",] }', report: "div:has(> .text-destructive) > p" },
  { path: "/json-formatter", input: "textarea", text: "{\n  a: 1}", report: "div:has(> .text-destructive) > p" },
  { path: "/json-diff", input: "textarea", text: "{bad" },
  { path: "/json-path-tester", input: "textarea", text: "{bad" },
  { path: "/json-to-zod", input: "textarea", text: "{bad" },
  { path: "/json-to-code", input: "textarea", text: "{bad" },
  { path: "/json-csv-converter", input: "textarea", text: "{bad" },
  { path: "/data-format-converter", input: "textarea", text: "{bad" },
  { path: "/cidr-calculator", input: "#cidr-input", text: "999.1.1.1/8" },
  { path: "/cidr-calculator", input: "#cidr-input", text: "10.0.0.0/99" },
  { path: "/pem-decoder", input: "textarea", text: "hello" },
  { path: "/fetch-to-curl", input: "textarea", text: "hello" },
];

for (const { path, input, text, report } of cases) {
  test(`${path} reports ${JSON.stringify(text)} in Vietnamese`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.locator(input).first().fill(text);
    const reports = page.locator(report ?? '[role="alert"], .text-destructive, .text-red-500').filter({ hasText: /\S/ });
    await expect(reports.first()).toBeVisible();
    const texts = (await reports.allInnerTexts()).join("\n");
    expect(texts, "an error message is shown").not.toBe("");
    expect(texts).not.toMatch(ENGLISH_ERROR_WORDS);
  });
}
