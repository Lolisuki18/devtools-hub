import { describe, expect, it } from "vitest";
import {
  csvToJson,
  detectDelimiter,
  flattenRow,
  inferValue,
  jsonToCsv,
  parseCsv,
  unflattenRow,
  type CsvToJsonOptions,
  type JsonToCsvOptions,
} from "../json-csv-converter-utils";

const toCsv: JsonToCsvOptions = { delimiter: ",", flatten: true, header: true };
const toJson: CsvToJsonOptions = { delimiter: "auto", header: true, typed: true, unflatten: true, indent: 2 };

function csv(source: string, options = toCsv) {
  const r = jsonToCsv(source, options);
  if (!r.ok) throw new Error(r.error);
  return r.output;
}
function json(source: string, options = toJson) {
  const r = csvToJson(source, options);
  if (!r.ok) throw new Error(r.error);
  return JSON.parse(r.output || "null");
}

describe("jsonToCsv", () => {
  it("writes a header and one line per object", () => {
    expect(csv('[{"id":1,"name":"An"},{"id":2,"name":"Bình"}]')).toBe("id,name\n1,An\n2,Bình");
  });

  it("uses the union of keys in first-seen order and leaves gaps empty", () => {
    expect(csv('[{"a":1},{"b":2,"a":3}]')).toBe("a,b\n1,\n3,2");
  });

  it("quotes cells with the delimiter, quotes, newlines or edge spaces", () => {
    expect(csv('[{"t":"a,b","q":"say \\"hi\\"","n":"x\\ny","s":" pad"}]')).toBe('t,q,n,s\n"a,b","say ""hi""","x\ny"," pad"');
  });

  it("flattens nested objects and arrays into dotted columns", () => {
    expect(csv('[{"user":{"name":"An","tags":["a","b"]}}]')).toBe("user.name,user.tags.0,user.tags.1\nAn,a,b");
  });

  it("keeps nested values as JSON text when not flattening", () => {
    expect(csv('[{"user":{"n":1}}]', { ...toCsv, flatten: false })).toBe('user\n"{""n"":1}"');
  });

  it("treats a single object as one row and primitives as a value column", () => {
    expect(csv('{"a":1}')).toBe("a\n1");
    expect(csv("[1,2]")).toBe("value\n1\n2");
  });

  it("honours the delimiter and the header switch", () => {
    expect(csv('[{"a":"x;y","b":2}]', { delimiter: ";", flatten: true, header: false })).toBe('"x;y";2');
  });

  it("reports invalid JSON and accepts empty input", () => {
    expect(jsonToCsv("{oops", toCsv).ok).toBe(false);
    expect(jsonToCsv("  ", toCsv)).toEqual({ ok: true, output: "", rows: 0, columns: 0 });
  });
});

describe("parseCsv", () => {
  it("handles quotes, doubled quotes and newlines inside a field", () => {
    expect(parseCsv('a,"b ""c""","d\ne"\n1,2,3', ",")).toEqual([
      ["a", 'b "c"', "d\ne"],
      ["1", "2", "3"],
    ]);
  });

  it("accepts CRLF, a BOM and a missing final newline, and skips blank lines", () => {
    expect(parseCsv("\uFEFFa,b\r\n1,2\r\n\r\n3,4", ",")).toEqual([
      ["a", "b"],
      ["1", "2"],
      ["3", "4"],
    ]);
  });

  it("keeps an empty trailing cell", () => {
    expect(parseCsv("a,b,\n1,,", ",")).toEqual([
      ["a", "b", ""],
      ["1", "", ""],
    ]);
  });

  it("rejects an unterminated quote", () => {
    expect(parseCsv('a,"b', ",")).toEqual({ error: "Unterminated quoted field" });
  });
});

describe("detectDelimiter", () => {
  it("picks the most frequent separator outside quotes", () => {
    expect(detectDelimiter("a;b;c\n1;2;3")).toBe(";");
    expect(detectDelimiter("a\tb\tc")).toBe("\t");
    expect(detectDelimiter("a|b|c")).toBe("|");
    expect(detectDelimiter('"a,b,c";x;y')).toBe(";");
    expect(detectDelimiter("single")).toBe(",");
  });
});

describe("inferValue", () => {
  it("converts only unambiguous scalars", () => {
    expect(inferValue("42")).toBe(42);
    expect(inferValue("-1.5e3")).toBe(-1500);
    expect(inferValue("true")).toBe(true);
    expect(inferValue("null")).toBeNull();
    expect(inferValue("007")).toBe("007");
    expect(inferValue("1,5")).toBe("1,5");
    expect(inferValue("12345678901234567890")).toBe("12345678901234567890");
    expect(inferValue("")).toBe("");
  });
});

describe("csvToJson", () => {
  it("builds objects from the header with typed values", () => {
    expect(json("id,name,ok\n1,An,true\n2,Bình,false")).toEqual([
      { id: 1, name: "An", ok: true },
      { id: 2, name: "Bình", ok: false },
    ]);
  });

  it("keeps strings when typing is off", () => {
    expect(json("a\n1", { ...toJson, typed: false })).toEqual([{ a: "1" }]);
  });

  it("names columns itself when there is no header", () => {
    expect(json("1,2\n3,4", { ...toJson, header: false })).toEqual([
      { column1: 1, column2: 2 },
      { column1: 3, column2: 4 },
    ]);
  });

  it("rebuilds nested objects and arrays from dotted columns", () => {
    expect(json("user.name,user.tags.0,user.tags.1\nAn,a,b")).toEqual([{ user: { name: "An", tags: ["a", "b"] } }]);
  });

  it("round-trips a nested document", () => {
    const original = [{ id: 1, user: { name: "An", tags: ["a", "b"] }, note: 'he said "hi", ok' }];
    expect(json(csv(JSON.stringify(original)))).toEqual(original);
  });

  it("leaves flat dotted columns alone when not unflattening", () => {
    expect(json("a.b\n1", { ...toJson, unflatten: false })).toEqual([{ "a.b": 1 }]);
  });

  it("does not let a column name reach Object.prototype", () => {
    json("__proto__.polluted\nyes");
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.keys(unflattenRow({ "a.__proto__.x": 1 }))).toEqual(["a.__proto__.x"]);
  });

  it("detects the delimiter and reports row and column counts", () => {
    const r = csvToJson("a;b\n1;2\n3;4", toJson);
    expect(r).toMatchObject({ ok: true, rows: 2, columns: 2, delimiter: ";" });
  });

  it("fills ragged rows and returns [] for a header-only file", () => {
    expect(json("a,b\n1")).toEqual([{ a: 1 }]);
    expect(json("a,b")).toEqual([]);
  });
});

describe("flattenRow / unflattenRow", () => {
  it("marks empty containers", () => {
    expect(flattenRow({ a: {}, b: [] })).toEqual({ a: "{}", b: "[]" });
  });
});
