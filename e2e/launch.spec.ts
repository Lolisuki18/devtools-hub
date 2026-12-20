import { expect, test } from "@playwright/test";

// What the pre-launch check found, kept as tests so it cannot come back: the site loads nothing from third parties,
// the policy says what the site really does, and the claims on the public pages are ones the site can stand behind.

const PAGES = ["/", "/json-formatter", "/regex-tester", "/about", "/privacy-policy", "/terms", "/verify-privacy"];

test("no page asks a third-party host for anything, and the only cookie is the sidebar state", async ({ page, context }) => {
  const external = new Set<string>();
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith("http") && url.host !== new URL(page.url() || "http://localhost").host && !r.url().startsWith("http://localhost")) external.add(url.host);
  });
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  expect([...external]).toEqual([]);
  expect((await context.cookies()).map((c) => c.name).sort()).toEqual(["sidebar_state"]);
});

test("the privacy policy matches what the site does", async ({ page }) => {
  await page.goto("/privacy-policy");
  await page.waitForLoadState("networkidle");
  const text = await page.locator("main").innerText();
  // no ads, so no DoubleClick / personalised-ads promises (the policy may still say that AdSense is NOT used)
  expect(text).not.toMatch(/DoubleClick|DART|personali[sz]ed ads|quảng cáo được cá nhân hóa/i);
  expect(text).toContain("không hiển thị quảng cáo");
  // the one cookie, and the model downloads of the two AI tools, are disclosed
  expect(text).toContain("sidebar_state");
  expect(text).toMatch(/jsDelivr.*Hugging Face/s);
  // the History feature is described
  expect(text).toContain("Lịch sử");
  await expect(page.getByRole("link", { name: "Kiểm chứng quyền riêng tư" })).toHaveAttribute("href", "/verify-privacy");
});

test("the English policy says the same", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("devtools-hub-language", "en"));
  await page.goto("/privacy-policy");
  await page.waitForLoadState("networkidle");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/DoubleClick|DART|personali[sz]ed ads|quảng cáo được cá nhân hóa/i);
  expect(text).toContain("shows no ads");
  expect(text).toContain("sidebar_state");
});

test("public pages make no absolute accuracy or ownership promises the Terms deny", async ({ page }) => {
  // the Terms legitimately list "absolute accuracy" as something they do NOT promise, so only the other pages are scanned for it
  for (const path of ["/about", "/changelog"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.locator("main").innerText(), path).not.toMatch(/chính xác tuyệt đối|chuẩn xác[^.]*tuyệt đối/i);
  }
  await page.goto("/terms");
  await page.waitForLoadState("networkidle");
  expect(await page.locator("main").innerText()).not.toMatch(/sở hữu trí tuệ tuyệt đối/i);
});

test("the Privacy Policy and the Terms say who runs the site", async ({ page }) => {
  for (const path of ["/privacy-policy", "/terms"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("main")).toContainText("Lê Nguyễn An Ninh");
    await expect(page.getByRole("link", { name: /@LOLISUKI18/ }).first()).toBeVisible();
  }
});

test("the .env.example output box shows keyboard focus", async ({ page }) => {
  await page.goto("/env-diff");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Tạo .env.example" }).click();
  await page.getByRole("button", { name: "Dữ liệu mẫu" }).click();
  const output = page.locator("#env-example-output");
  await page.keyboard.press("Tab");
  await output.focus({ focusVisible: true } as never);
  await expect(output).toBeFocused();
  const ring = await output.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(ring).not.toBe("none");
});

test("the OCR preview image has a description in the page language", async ({ page }) => {
  await page.goto("/image-ocr");
  await page.waitForLoadState("networkidle");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.locator('input[type="file"]').last().setInputFiles({ name: "x.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("img", { name: "Ảnh xem trước để trích xuất chữ" })).toBeVisible();
});
