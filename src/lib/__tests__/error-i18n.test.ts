import { describe, expect, it } from "vitest";
import { localizeError } from "../error-i18n";

describe("localizeError", () => {
  it("leaves English alone", () => {
    expect(localizeError("Unexpected end of JSON input", "en")).toBe("Unexpected end of JSON input");
  });

  it("translates the message from the bug report and keeps the position", () => {
    expect(localizeError("Expected property name or '}' in JSON at position 4 (line 2 column 3)", "vi")).toBe("Cần tên thuộc tính hoặc dấu '}' (vị trí 4)");
  });

  it("translates the messages V8 really produces", () => {
    const cases = ["{", "{'a':1}", '{"a":1,}', '{"a" 1}', '{"a":1 "b":2}', "[1 2]", '"abc', "tru", "01", '{"a":1} x', "-", "1.", "1e", '"\\q"', '"\\u12"', '"a\nb"', "undefined"];
    for (const text of cases) {
      let message = "";
      try {
        JSON.parse(text);
      } catch (e) {
        message = (e as Error).message;
      }
      expect(message, text).not.toBe("");
      const vi = localizeError(message, "vi");
      expect(vi, `${text} -> ${message}`).not.toBe(message);
      expect(vi).not.toMatch(/\b(Expected|Unexpected|Unterminated|in JSON|after)\b/);
    }
  });

  it("returns an unknown message unchanged instead of guessing", () => {
    expect(localizeError("JSON.parse: something new at line 1 column 2 of the JSON data", "vi")).toBe("JSON.parse: something new at line 1 column 2 of the JSON data");
  });
});

import { parseCidr, splitCidr } from "../cidr-calculator-utils";
import { parsePem } from "../pem-decoder-utils";
import { parseJsonPath } from "../json-path-tester-utils";
import { parseFetchCall } from "../fetch-to-curl-utils";
import { generateKsuid, generateNanoId } from "../id-toolkit-utils";

describe("localizeError on what the tools really throw", () => {
  const message = (run: () => unknown) => {
    try {
      run();
    } catch (e) {
      return (e as Error).message;
    }
    throw new Error("did not throw");
  };
  const cases: [string, () => unknown][] = [
    ["cidr bad ip", () => parseCidr("999.1.1.1/8")],
    ["cidr bad ipv6", () => parseCidr("1:2:3/8")],
    ["cidr empty", () => parseCidr("")],
    ["cidr prefix", () => parseCidr("10.0.0.0/99")],
    ["cidr two slashes", () => parseCidr("10.0.0.0/8/9")],
    ["cidr split", () => splitCidr("10.0.0.0/8", 4)],
    ["pem none", () => parsePem("hello")],
    ["jsonpath start", () => parseJsonPath("a.b")],
    ["jsonpath empty", () => parseJsonPath("  ")],
    ["jsonpath func", () => parseJsonPath("$[?foo(@.a)]")],
    ["jsonpath unexpected", () => parseJsonPath("$.a )")],
    ["fetch none", () => parseFetchCall("hello")],
    ["fetch arg", () => parseFetchCall("fetch(url)")],
    ["fetch obj", () => parseFetchCall('fetch("https://a.b", 5)')],
    ["fetch template", () => parseFetchCall("fetch(`https://a.b/${x}`)")],
    ["nanoid alphabet", () => generateNanoId(10, "a")],
    ["nanoid size", () => generateNanoId(0)],
    ["ksuid range", () => generateKsuid(-1e15)],
  ];

  it.each(cases)("%s is translated", (_name, run) => {
    const original = message(run);
    const vi = localizeError(original, "vi");
    expect(vi, original).not.toBe(original);
    expect(vi).toMatch(/[ạảãàáâăắằẳẵặấầẩẫậèéẹẻẽêềếểễệìíịỉĩòóọỏõôồốổỗộơờớởỡợùúụủũưừứửữựỳýỵỷỹđ]/i);
  });
});

import { parse as parseYaml } from "yaml";
import { parse as parseToml } from "smol-toml";

describe("localizeError for other engines and libraries", () => {
  it("translates Firefox JSON.parse messages and keeps the position", () => {
    expect(localizeError("JSON.parse: expected property name or '}' at line 2 column 3 of the JSON data", "vi")).toBe("Cần tên thuộc tính hoặc '}' (dòng 2, cột 3)");
    expect(localizeError("JSON.parse: unexpected end of data at line 1 column 2 of the JSON data", "vi")).toBe("Dữ liệu kết thúc đột ngột (dòng 1, cột 2)");
    expect(localizeError("JSON.parse: unterminated string literal", "vi")).toBe("Chuỗi chưa được đóng dấu nháy");
  });

  it("translates Safari JSON messages", () => {
    expect(localizeError("JSON Parse error: Unexpected EOF", "vi")).toBe("Dữ liệu kết thúc đột ngột");
    expect(localizeError("JSON Parse error: Expected '}'", "vi")).toBe("Cần '}'");
    expect(localizeError("JSON Parse error: Unrecognized token 'x'", "vi")).toBe("Ký tự không nhận dạng được 'x'");
  });

  const yamlCases = ["a: b: c", "a: [1, 2", 'a: "x', "- a\nb: 1", "a: 1\na: 2", "a:\n\t- b", "key: *unknown", "a: |x\n b", "{a: 1", "a: @x"];
  it.each(yamlCases)("translates the YAML error for %j and keeps its code frame", (text) => {
    let message = "";
    try {
      parseYaml(text);
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).not.toBe("");
    const vi = localizeError(message, "vi");
    expect(vi, message).not.toBe(message);
    expect(vi).not.toMatch(/\b(must|not allowed|Missing|Unexpected|Unresolved)\b/);
    if (message.includes("\n")) expect(vi.slice(vi.indexOf("\n"))).toBe(message.slice(message.indexOf("\n")));
  });

  const tomlCases = ["a =", "a = [1,", 'a = "x', "[t\na=1", "a = 1\na = 2", "= 1", "a = 1 b = 2", "a = 0x", "a = 2020-13-45"];
  it.each(tomlCases)("translates the TOML error for %j", (text) => {
    let message = "";
    try {
      parseToml(text);
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).not.toBe("");
    const vi = localizeError(message, "vi");
    expect(vi, message).not.toBe(message);
    expect(vi.startsWith("TOML không hợp lệ: ")).toBe(true);
  });

  it("translates V8 errors whose excerpt was cut with ...", () => {
    const message = `Unexpected token ']', ..."["a", "b",]\n}" is not valid JSON`;
    expect(localizeError(message, "vi")).toBe(`Ký tự không hợp lệ ']' trong ..."["a", "b",]\n}": đây không phải JSON hợp lệ`);
    expect(localizeError(`Unexpected token 'x', "xaaaaaaaaaa"... is not valid JSON`, "vi")).toContain("Ký tự không hợp lệ 'x'");
  });
});
