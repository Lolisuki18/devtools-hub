import { describe, expect, it } from "vitest";

import { convertJsonToCode, DEFAULT_CONVERTER_OPTIONS as DEFAULTS, type JsonToCodeOptions } from "../json-to-code-utils";

const USER = `{"user_id":1,"middle_name":null,"is_verified":true,"created_at":"2026-12-21T15:41:00+07:00","profile":{"avatar_url":"https://example.com/a.png","bio":null}}`;
const LIST = `[{"id":1,"discount":10},{"id":2,"note":"free ship"},{"id":3,"discount":null,"note":null}]`;
const KEYS = `{"class":"A","default":"fallback","user-name":"kebab","1st_place":"gold"}`;

async function convert(json: string, options: Partial<JsonToCodeOptions>) {
  const result = await convertJsonToCode(json, { ...DEFAULTS, typeName: "OrderResponse", ...options });
  expect(result.error).toBeUndefined();
  return result.code;
}

describe("TypeScript camelCase", () => {
  it("keeps names that are already camelCase, and converts the others the same way", async () => {
    expect(await convert('{"orderId":1,"imageUrl":"x"}', { targetLanguage: "typescript" })).toMatch(/orderId: +number;\s+imageUrl: +string;/);
    expect(await convert('{"order_id":1}', { targetLanguage: "typescript" })).toContain("orderId: number;");
  });
});

describe("Java", () => {
  it("maps every JSON key with @JsonProperty, without the converter class", async () => {
    const code = await convert(KEYS, { targetLanguage: "java" });
    for (const key of ["class", "default", "user-name", "1st_place"]) expect(code).toContain(`@JsonProperty("${key}")\n    private String `);
    expect(code).toContain("import com.fasterxml.jackson.annotation.*;");
    expect(code).toMatch(/^package /);
    expect(code).not.toMatch(/Converter|onMethod_/);
  });

  it("keeps the file headers when there are several classes, and annotates getters without Lombok", async () => {
    const code = await convert(USER, { targetLanguage: "java", java: { ...DEFAULTS.java, useLombok: false } });
    expect(code).toMatch(/^\/\/ OrderResponse\.java/);
    expect(code).toContain("// Profile.java");
    expect(code).toMatch(/@JsonProperty\("is_verified"\)\s+public boolean/);
    expect(code).not.toContain("Converter");
  });

  it("still adds the converter when asked", async () => {
    expect(await convert(KEYS, { targetLanguage: "java", java: { ...DEFAULTS.java, justTypes: false } })).toContain("public class Converter");
  });
});

describe("TypeScript", () => {
  it("types dates as string and null-only fields as unknown", async () => {
    const code = await convert(USER, { targetLanguage: "typescript" });
    expect(code).toMatch(/createdAt: +string;/);
    expect(code).toMatch(/middleName: +unknown; \/\/ only null in the sample/);
    expect(code).not.toMatch(/\bDate\b/);
  });

  it("puts null last in unions", async () => {
    const code = await convert(LIST, { targetLanguage: "typescript" });
    expect(code).toMatch(/note\?: +string \| null;/);
    expect(code).not.toContain("null |");
    expect(await convert(`[{"a":[null,"x",1]},{"a":null}]`, { targetLanguage: "typescript" })).not.toContain("null |");
  });
});

describe("C#", () => {
  it("marks nullable references and keeps URLs as string", async () => {
    const list = await convert(LIST, { targetLanguage: "csharp" });
    expect(list).toMatch(/^#nullable enable annotations/);
    expect(list).toContain("public string? Note");
    expect(list).toContain("public long? Discount");
    const user = await convert(USER, { targetLanguage: "csharp" });
    expect(user).toContain("public string AvatarUrl");
    expect(user).toContain("public object? Bio");
    expect(user).toContain("public DateTimeOffset CreatedAt");
  });
});
