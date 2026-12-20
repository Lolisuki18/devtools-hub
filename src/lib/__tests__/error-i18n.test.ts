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
