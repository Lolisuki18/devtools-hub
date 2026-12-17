import { expect, test } from "@playwright/test";

test.describe("tool documentation follows the language setting", () => {
  test("English documentation replaces the Vietnamese text", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
    await page.goto("/slug-maker");
    await expect(page.getByRole("heading", { level: 2, name: /In-depth documentation & guide: URL Slug Maker/ })).toBeVisible();
    await expect(page.getByText("Correct diacritic removal, including đ and special letters")).toBeVisible();
    await expect(page.getByText("Tạo slug URL", { exact: false })).toHaveCount(0);
  });

  test("Vietnamese stays the default", async ({ page }) => {
    await page.goto("/slug-maker");
    await expect(page.getByRole("heading", { level: 2, name: /Tài liệu & Hướng dẫn chuyên sâu: Tạo slug URL/ })).toBeVisible();
  });

  test("structured data stays Vietnamese for search engines", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
    await page.goto("/slug-maker");
    await expect(page.getByRole("heading", { level: 2, name: /In-depth documentation/ })).toBeVisible();
    const ld = await page.locator("#documentation script[type='application/ld+json']").textContent();
    expect(ld).toContain("Tạo slug URL");
  });
});
