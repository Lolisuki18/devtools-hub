import { describe, expect, it } from "vitest";

import { matchesQuery, normalizeSearch, TOOL_KEYWORDS, toolSearchParts } from "../tool-search";
import { toolsRegistry } from "../tools-registry";

describe("tool-search", () => {
  it("only lists keywords for tools that exist", () => {
    const ids = new Set<string>(toolsRegistry.map((t) => t.id));
    for (const id of Object.keys(TOOL_KEYWORDS)) expect(ids.has(id), id).toBe(true);
  });

  it("folds case and Vietnamese accents", () => {
    expect(normalizeSearch("  Đường NGUYỄN ")).toBe("duong nguyen");
    expect(matchesQuery("ma qr", ["Mã QR"])).toBe(true);
    expect(matchesQuery("MÃ", ["ma qr"])).toBe(true);
  });

  it("requires every word of the query, in any order", () => {
    expect(matchesQuery("hex bin", ["Chuyển cơ số", "binary hex"])).toBe(true);
    expect(matchesQuery("hex zzz", ["binary hex"])).toBe(false);
    expect(matchesQuery("", ["anything"])).toBe(true);
    expect(matchesQuery("   ", ["anything"])).toBe(true);
  });

  it("finds tools by synonym", () => {
    const find = (query: string) =>
      toolsRegistry.filter((t) => matchesQuery(query, toolSearchParts(t.id, "", ""))).map((t) => t.id);
    expect(find("2fa")).toContain("totp-generator");
    expect(find("webhook")).toContain("hmac-generator");
    expect(find("camelcase")).toContain("case-converter");
    expect(find("x509")).toContain("pem-decoder");
    expect(find("bo dau")).toContain("slug-maker");
    expect(find("zzzz-no-such-thing")).toEqual([]);
  });
});
