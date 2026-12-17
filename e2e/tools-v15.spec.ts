import { expect, test, type Page } from "@playwright/test";

import { CSR_PEM } from "../src/lib/__tests__/pem-fixtures";

// Real interactions for the tools and features added after v1.4.0's first batch.
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("new tools", () => {
  test("fetch-to-curl converts the example and refuses a variable with a message", async ({ page }) => {
    await open(page, "/fetch-to-curl");
    await page.getByRole("button", { name: /Use example|Dùng ví dụ/ }).click();
    const out = page.locator("pre");
    await expect(out).toContainText("curl 'https://api.example.com/v1/orders?expand=items'");
    await expect(out).toContainText("-X POST");
    await expect(out).toContainText("-H 'Authorization: Bearer YOUR_TOKEN'");
    await expect(out).toContainText(`"note":"it'\\''s a gift"`);

    await page.locator("#fetch-to-curl-input").fill("fetch(url)");
    await expect(page.locator("p[role=alert]")).toBeVisible();
  });

  test("html-entity-unicode encodes and decodes both ways", async ({ page }) => {
    await open(page, "/html-entity-unicode");
    await page.locator("#entity-input").fill("café <b> 😀");
    await expect(page.locator("pre").first()).toHaveText("caf&eacute; &lt;b&gt; &#x1F600;");

    await page.getByRole("radio", { name: "JS / JSON (\\u00E9)" }).click();
    await expect(page.locator("pre").first()).toHaveText("caf\\u00E9 <b> \\uD83D\\uDE00");

    await page.getByRole("radio", { name: /Decode|Giải mã/ }).click();
    await page.locator("#entity-input").fill("caf\\u00E9 \\u{1F600}");
    await expect(page.locator("pre").first()).toHaveText("café 😀");
  });

  test("gitignore-generator builds the file from chosen templates and drops duplicates", async ({ page }) => {
    await open(page, "/gitignore-generator");
    await page.getByRole("button", { name: "Node.js", exact: true }).click();
    await page.getByRole("button", { name: "Logs", exact: true }).click();
    await page.getByRole("button", { name: "Django", exact: true }).click(); // also lists *.log
    const out = page.locator("pre");
    await expect(out).toContainText("# Node.js");
    await expect(out).toContainText("node_modules/");
    await expect(out).toContainText("# Logs");
    await expect(out).toContainText("logs/");
    expect(((await out.textContent()) ?? "").match(/^\*\.log$/gm) ?? []).toHaveLength(1); // Logs and Django both have it
    await expect(page.getByRole("button", { name: "Node.js", exact: true })).toHaveAttribute("aria-pressed", "true");
  });

  test("rsa-ecdsa-key-generator makes a key pair and hides the private key until asked", async ({ page }) => {
    await open(page, "/rsa-ecdsa-key-generator");
    await page.getByRole("button", { name: /Generate key pair|Tạo khóa/ }).click();
    await expect(page.getByText("-----BEGIN PUBLIC KEY-----")).toBeVisible();
    await expect(page.getByText("-----BEGIN PRIVATE KEY-----")).toHaveCount(0);
    await page.getByRole("button", { name: /Show private key|Hiện khóa riêng tư/ }).first().click();
    await expect(page.getByText("-----BEGIN PRIVATE KEY-----")).toBeVisible();
    await expect(page.getByText(/^SHA256:/)).toBeVisible();
    // no share button: a private key must never end up in a link
    await expect(page.getByRole("button", { name: /Share|Chia sẻ/ })).toHaveCount(0);
  });
});

test.describe("extended tools", () => {
  test("json-path-tester understands RFC 9535 functions", async ({ page }) => {
    await open(page, "/json-path-tester");
    await page.locator("#json-path-json").fill('{"books":[{"t":"Short","a":"Jon"},{"t":"A much longer title","a":"Ann"}]}');
    await page.locator("#json-path-expression").fill("$.books[?length(@.t) > 10 && match(@.a, 'A.*')].t");
    await expect(page.locator("pre", { hasText: /^"A much longer title"$/ })).toBeVisible();
    await page.locator("#json-path-expression").fill("$.books[?nope(@.t)]");
    await expect(page.locator("div[role=alert]:not(#__next-route-announcer__)")).toContainText(/Unknown function|nope/);
  });

  test("pem-decoder reads a certificate request", async ({ page }) => {
    await open(page, "/pem-decoder");
    await page.locator("#pem-decoder-input").fill(CSR_PEM);
    await expect(page.getByText("CN=csr.example.test, O=Verdbench Test")).toBeVisible();
    await expect(page.getByText("www.csr.example.test")).toBeVisible();
    await expect(page.getByText("ecdsa-with-SHA256")).toBeVisible();
  });

  test("ai-tokenizer compares monthly cost across models", async ({ page }) => {
    await open(page, "/ai-tokenizer");
    await page.getByRole("button", { name: /Cost Comparison|Bảng giá đa mô hình/ }).click();
    const heading = page.getByRole("heading", { name: /Monthly cost estimate|Ước tính chi phí hàng tháng/ });
    await expect(heading).toBeVisible();
    await page.getByLabel(/Requests \/ day|Số lượt gọi/).fill("2000");
    await expect(page.getByText(/Cheapest|Rẻ nhất/)).toBeVisible();
  });
});

test.describe("markdown preview", () => {
  test("renders after the lazy chunk loads", async ({ page }) => {
    await open(page, "/markdown-editor");
    await expect(page.locator(".prose h1", { hasText: "Verdbench" })).toBeVisible();
    await expect(page.locator(".prose table")).toBeVisible();
  });
});

test.describe("verify-privacy page", () => {
  test("lists origins and shows the CSP block test result", async ({ page }) => {
    await open(page, "/verify-privacy");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("origin-list")).toContainText(new URL(page.url()).origin);
    await page.getByRole("button", { name: /Try it|Thử gửi/ }).click();
    // the CSP forbids this host, so the browser must stop it itself
    await expect(page.getByText(/Blocked by the CSP|Bị chặn bởi CSP/)).toBeVisible();
  });
});

test.describe("pkcs12", () => {
  test("pem-decoder opens a .p12 with its password and never shows the private key", async ({ page }) => {
    const { P12_MODERN_B64 } = await import("../src/lib/__tests__/pkcs12-fixtures");
    await open(page, "/pem-decoder");
    await page.getByLabel(/Choose file|Chọn tệp/).setInputFiles({ name: "site.p12", mimeType: "application/x-pkcs12", buffer: Buffer.from(P12_MODERN_B64, "base64") });
    await expect(page.getByRole("alert").filter({ hasText: /password|mật khẩu|Wrong/i })).toBeVisible();
    await page.getByLabel(/File password|Mật khẩu của tệp/).fill("s3cret");
    await page.getByRole("button", { name: /Open file|Mở tệp/ }).click();
    await expect(page.getByRole("status").filter({ hasText: /1 (certificate|chứng chỉ)/ })).toBeVisible();
    await expect(page.getByText("p12.test").first()).toBeVisible();
    expect(await page.locator("body").innerText()).not.toContain("-----BEGIN PRIVATE KEY");
    await expect(page.locator("#pem-decoder-input")).not.toHaveValue(/PRIVATE KEY/);
    // the password and file are not remembered
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(stored).not.toContain("s3cret");
  });
});

test.describe("cidr calculator", () => {
  test("works out a range, checks an IP and splits it", async ({ page }) => {
    await open(page, "/cidr-calculator");
    await page.locator("#cidr-input").fill("192.168.1.77/24");
    await expect(page.getByText("192.168.1.255", { exact: true })).toBeVisible();
    await expect(page.getByRole("definition").filter({ hasText: "255.255.255.0" })).toBeVisible();
    await page.getByLabel(/IP có nằm trong dải|Is an IP inside/).fill("192.168.1.200");
    await expect(page.getByRole("status")).toContainText(/nằm trong|is inside/);
    await page.getByLabel(/Prefix mới|New prefix/).fill("26");
    await expect(page.getByText("192.168.1.192/26")).toBeVisible();
  });
});
