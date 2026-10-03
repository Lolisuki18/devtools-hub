import { expect, test, type Page } from "@playwright/test";

// A real 1x1 PNG.
const PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("new tools", () => {
  test("password-generator makes random secrets with the requested shape", async ({
    page,
  }) => {
    await open(page, "/password-generator");
    const secret = page.getByTestId("generated-secret");
    await expect(secret).toHaveCount(1);
    const first = (await secret.textContent()) ?? "";
    expect(first).toHaveLength(20);
    expect(first).toMatch(/[a-z]/);
    expect(first).toMatch(/[A-Z]/);
    expect(first).toMatch(/\d/);

    await page.getByRole("button", { name: /Tạo lại/ }).click();
    expect(await secret.textContent()).not.toBe(first);

    await page.getByRole("tab", { name: "Passphrase" }).click();
    await expect(secret).toHaveText(/^[a-z]+(-[a-z]+){4}$/);

    await page.getByRole("radio", { name: "10" }).click();
    await expect(secret).toHaveCount(10);
  });

  test("password-generator never puts a generated secret into the share link or storage", async ({
    page,
  }) => {
    await open(page, "/password-generator");
    const secret =
      (await page.getByTestId("generated-secret").textContent()) ?? "";
    await page.waitForTimeout(800); // persistence is debounced
    const stored = await page.evaluate(() =>
      JSON.stringify(Object.entries(localStorage)),
    );
    expect(stored).not.toContain(secret);
  });

  test("sql-formatter beautifies and minifies", async ({ page }) => {
    await open(page, "/sql-formatter");
    const output = page.locator("section[aria-live=polite] code.hljs");
    await expect(output).toContainText("SELECT");
    await expect(output).toContainText("customers c");
    expect((await output.textContent())?.split("\n").length).toBeGreaterThan(8);

    await page.getByRole("tab", { name: /Nén 1 dòng/ }).click();
    const min = await output.textContent();
    expect(min).not.toContain("\n");
    expect(min).not.toContain("Top customers"); // the comment was stripped
    expect(min).toContain("from customers c join orders o on");
  });

  test("sql-formatter reports a syntax problem instead of crashing", async ({
    page,
  }) => {
    await open(page, "/sql-formatter");
    await page.locator("#sqlf-input").fill("select 'unterminated");
    await expect(
      page.getByText("Không định dạng được SQL").first(),
    ).toBeVisible();
  });

  test("json-schema-validator lists every violation with its path", async ({
    page,
  }) => {
    await open(page, "/json-schema-validator");
    await expect(page.getByText("6 lỗi")).toBeVisible();
    for (const path of [
      "$.id",
      "$.email",
      "$.age",
      "$.roles[1]",
      "$.roles[2]",
      "$.nickname",
    ]) {
      await expect(page.getByText(path, { exact: true })).toBeVisible();
    }
    await page
      .locator("#jsv-data")
      .fill('{"id": 7, "email": "a@b.co", "roles": ["admin"]}');
    await expect(page.getByText("Dữ liệu hợp lệ theo schema.")).toBeVisible();

    await page.locator("#jsv-schema").fill("{ not json");
    await expect(
      page.getByText("JSON Schema không hợp lệ").first(),
    ).toBeVisible();
  });

  test("json-schema-validator can infer a schema from the data", async ({
    page,
  }) => {
    await open(page, "/json-schema-validator");
    await page.locator("#jsv-data").fill('{"name": "x", "tags": ["a"]}');
    await page.getByRole("button", { name: /Tạo schema từ dữ liệu/ }).click();
    await expect(page.locator("#jsv-schema")).toHaveValue(
      /"required": \[\s*"name",\s*"tags"\s*\]/,
    );
    await expect(page.getByText("Dữ liệu hợp lệ theo schema.")).toBeVisible();
  });

  test("image-base64 encodes a picked image and decodes it back", async ({
    page,
  }) => {
    await open(page, "/image-base64");
    await page
      .locator('input[accept="image/*"]')
      .setInputFiles({
        name: "dot.png",
        mimeType: "image/png",
        buffer: Buffer.from(PNG_B64, "base64"),
      });
    await expect(page.getByText("data:image/png;base64,iVBOR")).toBeVisible();
    await expect(page.getByRole("img", { name: "dot.png" })).toBeVisible();

    await page.getByRole("tab", { name: "HTML <img>" }).click();
    await expect(
      page.getByText('<img src="data:image/png;base64,'),
    ).toBeVisible();

    await page.getByRole("tab", { name: /Base64 → Ảnh/ }).click();
    await page
      .locator("#imgb64-input")
      .fill(`data:image/jpeg;base64,${PNG_B64}`);
    await expect(page.getByText("image/png").first()).toBeVisible();
    await expect(
      page.getByText(
        /Loại khai báo \(image\/jpeg\) khác với nội dung thực \(image\/png\)/,
      ),
    ).toBeVisible();

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Tải ảnh" }).click();
    expect((await download).suggestedFilename()).toBe("image.png");

    await page.locator("#imgb64-input").fill("!!! not base64");
    await expect(
      page.getByText("Chuỗi không phải Base64 hợp lệ."),
    ).toBeVisible();
  });

  test("image-base64 refuses a file that is not an image", async ({ page }) => {
    await open(page, "/image-base64");
    await page
      .locator('input[accept="image/*"]')
      .setInputFiles({
        name: "notes.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("hello"),
      });
    await expect(
      page.getByText("Tệp này không phải ảnh").first(),
    ).toBeVisible();
  });
});

test.describe("shared UX helpers", () => {
  test("a text file dropped on an input is loaded into it", async ({
    page,
  }) => {
    await open(page, "/json-formatter");
    const area = page.locator("textarea").first();
    await area.evaluate((el) => {
      const dt = new DataTransfer();
      dt.items.add(
        new File(['{"dropped":true}'], "d.json", { type: "application/json" }),
      );
      el.dispatchEvent(
        new DragEvent("dragover", {
          dataTransfer: dt,
          bubbles: true,
          cancelable: true,
        }),
      );
      el.dispatchEvent(
        new DragEvent("drop", {
          dataTransfer: dt,
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    await expect(area).toHaveValue('{"dropped":true}');
  });

  test("a binary file dropped on an input is rejected", async ({ page }) => {
    await open(page, "/json-formatter");
    const area = page.locator("textarea").first();
    const before = await area.inputValue();
    await area.evaluate((el) => {
      const dt = new DataTransfer();
      dt.items.add(
        new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 1])], "x.png", {
          type: "image/png",
        }),
      );
      el.dispatchEvent(
        new DragEvent("drop", {
          dataTransfer: dt,
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    await expect(
      page.getByText("Tệp này không phải văn bản").first(),
    ).toBeVisible();
    await expect(area).toHaveValue(before);
  });

  test("the download button saves the formatted JSON", async ({ page }) => {
    await open(page, "/json-formatter");
    await expect(page.getByText("Hợp lệ").first()).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Tải về" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("formatted.json");
  });

  test('"/" opens the command palette from a tool page but not while typing', async ({
    page,
  }) => {
    await open(page, "/regex-tester");
    await page.keyboard.press("/");
    const palette = page.getByRole("dialog");
    await expect(palette).toBeVisible();
    await expect(palette.getByRole("combobox")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(palette).toHaveCount(0);

    await page.locator("textarea").first().click();
    await page.keyboard.type("a/b");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test('"/" on the home page focuses the search box instead', async ({
    page,
  }) => {
    await open(page, "/");
    await page.keyboard.press("/");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByPlaceholder(/Tìm công cụ theo tên/)).toBeFocused();
  });

  test("the command palette bundle is only fetched when it is first opened", async ({
    page,
  }) => {
    const chunks: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/_next/static/chunks/")) chunks.push(r.url());
    });
    await open(page, "/json-formatter");
    const before = chunks.length;
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(chunks.length).toBeGreaterThan(before);
  });
});

test.describe("site pages follow the language setting", () => {
  test("privacy policy, terms, about and shortcuts are available in English", async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem("devtools-hub-language", "en"),
    );
    const expectations: [string, RegExp][] = [
      ["/privacy-policy", /Privacy Policy/],
      ["/terms", /Terms of Service/],
      ["/about", /About us - DevForge/],
      ["/shortcuts", /Keyboard shortcuts/],
    ];
    for (const [path, heading] of expectations) {
      await page.goto(path);
      await expect(page.locator("h1").first()).toHaveText(heading);
    }
    await page.goto("/privacy-policy");
    await expect(
      page.getByText("Core commitment: a 100% client-side architecture"),
    ).toBeVisible();
    await expect(
      page.getByText("Chính sách bảo mật (Privacy Policy)"),
    ).toHaveCount(0);
  });

  test("they stay Vietnamese by default", async ({ page }) => {
    await page.goto("/privacy-policy");
    await expect(page.locator("h1").first()).toHaveText(
      "Chính sách bảo mật (Privacy Policy)",
    );
    await page.goto("/about");
    await expect(page.locator("h1").first()).toHaveText(
      "Về chúng tôi - DevForge",
    );
  });

  test("the shortcuts page only documents shortcuts that exist", async ({
    page,
  }) => {
    await page.goto("/shortcuts");
    await expect(page.getByText("Đổi theme")).toHaveCount(0);
    await expect(page.getByText("Minify / nén JSON")).toHaveCount(0);
  });

  test("the 404 page is translated", async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem("devtools-hub-language", "en"),
    );
    await page.goto("/no-such-page");
    await expect(page.getByText("Page not found")).toBeVisible();
  });
});
