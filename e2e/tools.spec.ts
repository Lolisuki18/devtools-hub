import { expect, test, type Page } from "@playwright/test";

import { EC_CERT_PEM, RSA_CERT_PEM } from "../src/lib/__tests__/pem-fixtures";

// Real interactions (type, click, read the result) for the tools added in v1.4.0. The unit tests cover the logic;
// these make sure the UI is actually wired to it.
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("v1.4.0 tools", () => {
  test("case-converter shows every style for the typed text", async ({ page }) => {
    await open(page, "/case-converter");
    await page.locator("#case-converter-input").fill("hello world-foo_bar");
    const results = page.locator("li pre");
    await expect(results.filter({ hasText: /^helloWorldFooBar$/ })).toHaveCount(1);
    await expect(results.filter({ hasText: /^hello_world_foo_bar$/ })).toHaveCount(1);
    await expect(results.filter({ hasText: /^hello-world-foo-bar$/ })).toHaveCount(1);
    await expect(results.filter({ hasText: /^HELLO_WORLD_FOO_BAR$/ })).toHaveCount(1);
  });

  test("json-path-tester lists matches with their paths and reports a bad expression", async ({ page }) => {
    await open(page, "/json-path-tester");
    await page.locator("#json-path-json").fill('{"store":{"book":[{"title":"A","price":5},{"title":"B","price":15}]}}');
    await page.locator("#json-path-expression").fill("$.store.book[?(@.price > 10)].title");
    await expect(page.getByText("$['store']['book'][1]['title']")).toBeVisible();
    await expect(page.locator("pre", { hasText: /^"B"$/ })).toBeVisible();

    await page.locator("#json-path-expression").fill("$.store.book[");
    await expect(page.locator("div[role=alert]:not(#__next-route-announcer__)")).toBeVisible();
  });

  test("pem-decoder shows the certificate fingerprint and never echoes a private key", async ({ page }) => {
    await open(page, "/pem-decoder");
    await page.locator("#pem-decoder-input").fill(RSA_CERT_PEM);
    await expect(page.getByText("D7:5F:E8:0E:BF:12:B4:81:8B:A7:EC:C1:06:6F:40:55:C3:51:91:80:D1:3A:09:F1:4B:EF:5A:49:1A:6C:7E:FC")).toBeVisible();

    await page.locator("#pem-decoder-input").fill(EC_CERT_PEM);
    await expect(page.getByText("81:37:2E:89:88:09:63:10:D0:CC:9A:E2:D7:69:27:17:03:0B:02:14:C1:02:CB:D2:4F:7D:12:CE:6A:57:FA:B8")).toBeVisible();

    const fakeKey = "-----BEGIN PRIVATE KEY-----\nMC4CAQAwBQYDK2VwBCIEIFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKE\n-----END PRIVATE KEY-----";
    await page.locator("#pem-decoder-input").fill(fakeKey);
    await page.waitForTimeout(800); // persistence is debounced
    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain("FAKEFAKEFAKE");
  });

  test("qr-code-generator makes a QR that qr-code-reader decodes back", async ({ page }) => {
    await open(page, "/qr-code-generator");
    await page.locator("#qr-url").fill("https://example.com/verdbench?ref=e2e");
    await expect(page.getByRole("img", { name: /QR/i })).toBeVisible();

    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Tải PNG" }).click()]);
    const path = await download.path();

    await open(page, "/qr-code-reader");
    await page.locator('input[aria-label="Chọn ảnh"]').setInputFiles(path);
    await expect(page.getByText("https://example.com/verdbench?ref=e2e").first()).toBeVisible();
  });

  test("qr-code-generator keeps the Wi-Fi password out of storage", async ({ page }) => {
    await open(page, "/qr-code-generator");
    await page.getByRole("tab", { name: /Wi-?Fi/i }).click();
    await page.locator("#qr-ssid").fill("Office");
    await page.locator("#qr-wifi-password").fill("S3cretPassw0rd!");
    await page.waitForTimeout(800);
    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain("S3cretPassw0rd");
  });

  test("hmac-generator matches RFC 4231 and verifies a webhook-style signature", async ({ page }) => {
    await open(page, "/hmac-generator");
    await page.locator("#hmac-message").fill("what do ya want for nothing?");
    await page.locator("#hmac-key").fill("Jefe");
    const expected = "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843";
    await expect(page.locator("pre")).toHaveText(expected);

    await page.locator("#hmac-expected").fill(`sha256=${expected}`);
    await expect(page.getByRole("status")).toContainText("Khớp");
    await page.locator("#hmac-expected").fill(`sha256=${expected.replace(/.$/, "0")}`);
    await expect(page.getByRole("status")).toContainText("Không khớp");

    await page.waitForTimeout(800);
    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain("Jefe");
  });

  test("totp-generator shows the code for the RFC secret and reads an otpauth link", async ({ page }) => {
    // Freeze time at RFC 6238's T=59s so the expected 6-digit code is the last six digits of 94287082.
    await page.clock.setFixedTime(new Date(59_000));
    await open(page, "/totp-generator");
    await page.locator("#totp-secret").fill("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
    await expect(page.locator("output")).toHaveText("287 082");

    await page.locator("#totp-secret").fill("otpauth://totp/ACME:john@example.com?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=ACME&digits=8");
    await expect(page.locator("output")).toHaveText("9428 7082");
    await expect(page.getByText("john@example.com")).toBeVisible();

    await page.waitForTimeout(800);
    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain("GEZDGNBV");
  });

  test("base-converter converts huge numbers exactly and reads a bit pattern as signed", async ({ page }) => {
    await open(page, "/base-converter");
    await page.locator("#base-input").fill("0xDEADBEEFCAFEBABE12");
    await expect(page.getByText("4 107 696 892 032 793 099 794")).toBeVisible();

    await page.locator("#base-input").fill("-1");
    await expect(page.getByText("1111 1111").first()).toBeVisible();

    await page.locator("#base-pattern").fill("ff");
    await expect(page.getByRole("status")).toContainText("-1");

    await page.locator("#base-input").fill("12");
    await page.getByRole("radio", { name: "2", exact: true }).click();
    await expect(page.locator("p[role=alert]")).toBeVisible();
  });
  test("slug-maker removes Vietnamese accents, honours options and numbers duplicates", async ({ page }) => {
    await open(page, "/slug-maker");
    await page.locator("#slug-input").fill("Đường Nguyễn Huệ & Quận 1\nĐường Nguyễn Huệ & Quận 1");
    const results = page.getByTestId("slug-result");
    await expect(results.first()).toHaveText("duong-nguyen-hue-and-quan-1");
    await expect(results.nth(1)).toHaveText("duong-nguyen-hue-and-quan-1");

    await page.getByLabel("Làm duy nhất", { exact: false }).check();
    await expect(results.nth(1)).toHaveText("duong-nguyen-hue-and-quan-1-2");

    await page.getByRole("radio", { name: "_" }).click();
    await expect(results.first()).toHaveText("duong_nguyen_hue_and_quan_1");
  });

  test("json-csv-converter quotes cells, detects the delimiter and round-trips nested data", async ({ page }) => {
    await open(page, "/json-csv-converter");
    const output = page.getByRole("textbox", { name: "Kết quả" });
    await expect(output).toHaveValue(/^id,name,city,tags\.0,tags\.1,address\.street,address\.zip\n1,An,Hà Nội,admin,dev,1 Lê Lợi,100000\n2,"Bình, Trần"/);

    await page.getByRole("tab", { name: "CSV → JSON" }).click();
    await page.getByRole("textbox", { name: "Đầu vào" }).fill('a;b.c\n1;"x;y"');
    await expect(output).toHaveValue(/"a": 1/);
    await expect(output).toHaveValue(/"c": "x;y"/);
    await expect(page.getByText("Dấu phân cách: ;")).toBeVisible();
  });

  test("env-json-converter reads quotes and interpolation and warns about problems", async ({ page }) => {
    await open(page, "/env-json-converter");
    const output = page.getByRole("textbox", { name: "Kết quả" });
    await expect(output).toHaveValue(/"DB_URL": "postgres:\/\/localhost:5432\/app"/);
    await expect(output).toHaveValue(/"GREETING": "Xin chào, \$USER"/);

    await page.getByRole("textbox", { name: "Đầu vào" }).fill("A=1\nA=2\nnot valid");
    await expect(page.getByText("Dòng 2: A bị khai báo lại, giá trị sau thắng")).toBeVisible();
    await expect(page.getByText("Dòng 3: không phải dạng KEY=giá trị, đã bỏ qua")).toBeVisible();

    await page.getByRole("tab", { name: "JSON → .env" }).click();
    await page.getByRole("textbox", { name: "Đầu vào" }).fill('{"db":{"host":"x y"},"debug":true}');
    await expect(output).toHaveValue("DB__HOST='x y'\nDEBUG=true");
  });

  test("jwt-diff marks changed, added and removed claims and measures time moves", async ({ page }) => {
    await open(page, "/jwt-diff");
    await page.getByRole("button", { name: "Dữ liệu mẫu" }).click();
    const table = page.getByRole("table");
    await expect(table.getByRole("row", { name: /role.*user.*admin.*Đổi/ })).toBeVisible();
    await expect(table.getByRole("row", { name: /scope\.0.*read.*Thêm/ })).toBeVisible();
    await expect(table.getByRole("row", { name: /kid.*k2.*Thêm/ })).toBeVisible();
    await expect(table.getByRole("row", { name: /exp.*lệch \+1h/ })).toBeVisible();
    await expect(page.getByText("Chữ ký khác nhau", { exact: true })).toBeVisible();

    await page.getByLabel("JWT B (sau)").fill("not-a-token");
    await expect(page.getByRole("alert").filter({ hasText: "JWT B" })).toContainText("Token JWT không đúng định dạng");
  });

  test("cron-visualizer compares one schedule across time zones and follows daylight saving", async ({ page }) => {
    await open(page, "/cron-visualizer");
    await page.getByLabel("Biểu thức Cron").fill("0 9 * * *");
    const group = page.getByRole("group", { name: "Múi giờ cần so sánh" });
    await group.getByLabel("Asia/Ho_Chi_Minh").check();
    const compare = page.getByRole("region", { name: "So sánh nhiều múi giờ" });
    await expect(compare.getByRole("columnheader", { name: /Asia\/Ho_Chi_Minh/ })).toBeVisible();
    // Written in UTC, 09:00 is 16:00 in Ho Chi Minh (UTC+7).
    await expect(compare.getByRole("row").nth(1)).toContainText("09:00");
    await expect(compare.getByRole("row").nth(1)).toContainText("16:00");
    await group.getByLabel("Asia/Ho_Chi_Minh").uncheck();
    await expect(compare.getByRole("columnheader", { name: /Asia\/Ho_Chi_Minh/ })).toHaveCount(0);
  });

  test("text-stats counts what a person sees and transforms lines", async ({ page }) => {
    await open(page, "/text-stats");
    await page.locator("#text-stats-input").fill("Xin chào 👍🏽 các bạn.\nZ\nitem10\nitem2\nitem2");
    await expect(page.getByTestId("stat-words")).toHaveText("8");
    await expect(page.getByTestId("stat-lines")).toHaveText("5");
    await expect(page.getByTestId("stat-sentences")).toHaveText("2");

    await page.getByRole("button", { name: "Loại dòng trùng" }).click();
    await expect(page.locator("#text-stats-input")).toHaveValue("Xin chào 👍🏽 các bạn.\nZ\nitem10\nitem2");
    await page.getByRole("button", { name: "Sắp xếp A→Z" }).click();
    await expect(page.locator("#text-stats-input")).toHaveValue("item2\nitem10\nXin chào 👍🏽 các bạn.\nZ");
  });
});
