import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Contact goes to Telegram, not email, and every place that shows it can also show the QR code.
const TELEGRAM = "https://t.me/LOLISUKI18";

test("the sidebar links to Telegram and shows its QR code on request", async ({ page }) => {
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");
  const link = page.getByRole("link", { name: "@LOLISUKI18" }).first();
  await expect(link).toHaveAttribute("href", TELEGRAM);
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Hiện mã QR" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Liên hệ qua Telegram" });
  await expect(dialog).toBeVisible();
  const code = dialog.getByRole("img", { name: "Mã QR mở Telegram @LOLISUKI18" });
  await expect(code).toBeVisible();
  // the code is a real image, not an empty placeholder
  await expect.poll(() => code.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(100);
  await expect(dialog.getByRole("link", { name: "Mở Telegram" })).toHaveAttribute("href", TELEGRAM);

  const violations = (await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa"]).analyze()).violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(violations).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("the about, privacy and terms pages offer Telegram and the QR code", async ({ page }) => {
  for (const path of ["/about", "/privacy-policy", "/terms"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expect(page.locator('a[href^="mailto:"]'), path).toHaveCount(0);
    await expect(page.locator(`main a[href="${TELEGRAM}"]`).first(), path).toBeVisible();
    await expect(page.getByRole("button", { name: "Hiện mã QR" }).last(), path).toBeVisible();
  }
});

test("the dialog is in English when the language is English", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
  await page.goto("/about");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Show QR code" }).last().click();
  await expect(page.getByRole("dialog", { name: "Contact on Telegram" }).getByRole("img", { name: "QR code that opens Telegram @LOLISUKI18" })).toBeVisible();
});
