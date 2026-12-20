import { expect, test } from "@playwright/test";

// Input history, the text pipeline, the palette actions and the "?" shortcut.

test("the history menu brings back an earlier input, and clearing it empties the list", async ({ page }) => {
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");
  const input = page.getByRole("textbox").first();
  await input.fill('{"first": 1}');
  await page.waitForTimeout(3200); // history keeps a state once it has been still for a moment
  await input.fill('{"second": 2}');
  await page.waitForTimeout(3200);

  await page.getByRole("button", { name: "Lịch sử" }).click();
  const items = page.getByRole("menuitem").filter({ hasText: /first|second/ });
  await expect(items).toHaveCount(2);
  await expect(items.first()).toContainText("second");
  await items.filter({ hasText: "first" }).click();
  await expect(input).toHaveValue('{"first": 1}');

  await page.getByRole("button", { name: "Lịch sử" }).click();
  await page.getByRole("menuitem", { name: "Xóa lịch sử" }).click();
  await page.getByRole("button", { name: "Lịch sử" }).click();
  await expect(page.getByText("Chưa có mục nào")).toBeVisible();
});

test("tools that hold secrets keep no history until it is switched on", async ({ page }) => {
  await page.goto("/hmac-generator");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Lịch sử" }).click();
  await expect(page.getByRole("menuitemcheckbox", { name: "Lưu lịch sử cho công cụ này" })).toHaveAttribute("aria-checked", "false");
});

test("the pipeline shows every step, stops at an error in Vietnamese, and saves a chain", async ({ page }) => {
  await page.goto("/pipeline-builder");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Base64 → JSON đẹp" }).click();
  const steps = page.getByTestId("pipeline-step");
  await expect(steps).toHaveCount(2);
  await expect(page.getByTestId("pipeline-output")).toContainText('"name": "Jane"');
  await expect(page.getByLabel("Kết quả bước 1")).toContainText('{"name":"Jane","tags":["a","b"]}');

  // a third step that cannot work on JSON text fails with a Vietnamese message and nothing is shown as final output
  await page.getByLabel("Thêm bước").selectOption("jwt-payload");
  await expect(steps).toHaveCount(3);
  const alert = steps.nth(2).getByRole("alert");
  await expect(alert).toContainText("Lỗi ở bước 3");
  await expect(alert).toContainText("JWT");
  await expect(page.getByTestId("pipeline-output")).toHaveText("");

  // reorder: move the failing step up, then remove it
  await page.getByRole("button", { name: /^Chuyển lên: JWT → payload/ }).click();
  await expect(steps.nth(1).getByRole("alert")).toBeVisible();
  await expect(steps.nth(2)).toContainText("Bỏ qua vì bước trước bị lỗi");
  await page.getByRole("button", { name: /^Bỏ bước này: JWT → payload/ }).click();
  await expect(steps).toHaveCount(2);

  await page.getByLabel("Tên chuỗi").fill("Giải Base64");
  await page.getByRole("button", { name: "Lưu chuỗi" }).click();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Giải Base64")).toBeVisible();
  await page.getByRole("button", { name: "Xóa: Giải Base64" }).click();
  await expect(page.getByText("Chưa lưu chuỗi nào.")).toBeVisible();
});

test("the JWT preset reads a payload and Clear empties the pipeline", async ({ page }) => {
  await page.goto("/pipeline-builder");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Đọc payload JWT" }).click();
  await expect(page.getByTestId("pipeline-output")).toContainText('"sub": "12345"');
  await page.getByRole("button", { name: "Xóa", exact: true }).click();
  await expect(page.getByTestId("pipeline-step")).toHaveCount(0);
});

test("the command palette runs actions: dark theme, English, and the shortcuts page", async ({ page }) => {
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");

  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("toi");
  await page.getByRole("option", { name: "Giao diện tối" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("english");
  await page.getByRole("option", { name: "Switch to English" }).click();
  await expect(page.getByRole("button", { name: "History" })).toBeVisible();

  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("phim tat");
  await page.getByRole("option", { name: "Keyboard shortcuts" }).click();
  await expect(page).toHaveURL(/\/shortcuts$/);
});

test("? opens the shortcuts page, but not while typing", async ({ page }) => {
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");
  await page.getByRole("textbox").first().click();
  await page.keyboard.type("a?b");
  await expect(page).toHaveURL(/\/json-formatter$/);
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("Shift+Slash");
  await expect(page).toHaveURL(/\/shortcuts$/);
});

test("a catastrophic regex is stopped after a timeout and the page stays usable", async ({ page }) => {
  test.setTimeout(90_000); // the stuck worker burns a core, so the test needs room when other workers run in parallel
  await page.goto("/regex-tester");
  await page.waitForLoadState("networkidle");
  const pattern = page.locator("input.font-mono").first();
  const text = page.locator("textarea").first();
  await text.fill(`${"a".repeat(40)}b`);
  await pattern.fill("^(a+)+$");

  // the page keeps responding while the worker is stuck: typing in the text box still works
  await text.pressSequentially("c", { delay: 20 });
  await expect(text).toHaveValue(`${"a".repeat(40)}bc`);

  const alert = page.getByRole("alert").filter({ hasText: "bị dừng" });
  await expect(alert).toBeVisible({ timeout: 30_000 });

  // a sane pattern works again straight away, with a fresh worker
  await pattern.fill("a+");
  await expect(alert).toBeHidden({ timeout: 15_000 });
  await expect(page.getByText("1 kết quả").first()).toBeVisible({ timeout: 15_000 });
});

test("a large text diff is computed in the background and then shown", async ({ page }) => {
  await page.goto("/text-diff-checker");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Soạn thảo" }).first().click();
  const make = (seed: number) => Array.from({ length: 1500 }, (_, i) => `line ${i % 97} value ${(i * seed) % 1013}`).join("\n");
  const boxes = page.locator("textarea");
  await boxes.nth(0).fill(make(3));
  await boxes.nth(1).fill(make(5));
  await boxes.nth(1).press("Control+Enter");
  await expect(page.getByRole("status").filter({ hasText: "Đang so sánh" })).toBeHidden({ timeout: 90_000 });
  await expect(page.getByText("1500 dòng gốc")).toBeVisible();
});

test("on a phone the JSON formatter shows the input and the output as tabs without overlap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/json-formatter");
  await page.waitForLoadState("networkidle");

  const inputTab = page.getByRole("tab", { name: "Đầu vào" });
  const outputTab = page.getByRole("tab", { name: "Đầu ra" });
  await expect(inputTab).toHaveAttribute("aria-selected", "true");
  const input = page.getByRole("textbox").first();
  await expect(input).toBeVisible();
  await expect(page.getByText("verdbench").first()).toBeVisible();

  await outputTab.click();
  await expect(input).toBeHidden();
  await expect(page.getByText('"nextjs"').locator("visible=true").first()).toBeVisible();

  // nothing is wider than the screen
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
