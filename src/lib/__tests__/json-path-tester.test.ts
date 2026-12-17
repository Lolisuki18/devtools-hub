import { describe, expect, it } from "vitest";

import { JsonPathError, queryJsonPath } from "../json-path-tester-utils";

const store = {
  store: {
    book: [
      { category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
      { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
      { category: "fiction", author: "Herman Melville", title: "Moby Dick", isbn: "0-553-21311-3", price: 8.99 },
      { category: "fiction", author: "J. R. R. Tolkien", title: "The Lord of the Rings", isbn: "0-395-19395-8", price: 22.99 },
    ],
    bicycle: { color: "red", price: 19.95 },
  },
  "odd key": 1,
};

const values = (expr: string, data: unknown = store) => queryJsonPath(data, expr).matches.map((m) => m.value);
const paths = (expr: string, data: unknown = store) => queryJsonPath(data, expr).matches.map((m) => m.path);

describe("json-path-tester-utils", () => {
  it("selects children by dot and bracket notation", () => {
    expect(values("$.store.bicycle.color")).toEqual(["red"]);
    expect(values("$['store']['bicycle']['color']")).toEqual(["red"]);
    expect(values("$['odd key']")).toEqual([1]);
    expect(values("$.missing.deeper")).toEqual([]);
  });

  it("returns the root for `$`", () => {
    expect(values("$")).toEqual([store]);
  });

  it("indexes arrays, including negative indexes", () => {
    expect(values("$.store.book[0].title")).toEqual(["Sayings of the Century"]);
    expect(values("$.store.book[-1].author")).toEqual(["J. R. R. Tolkien"]);
    expect(values("$.store.book[9]")).toEqual([]);
  });

  it("supports wildcards and unions", () => {
    expect(values("$.store.book[*].author")).toHaveLength(4);
    expect(values("$.store.bicycle.*")).toEqual(["red", 19.95]);
    expect(values("$.store.book[0,2].title")).toEqual(["Sayings of the Century", "Moby Dick"]);
    expect(values("$.store.bicycle['color','price']")).toEqual(["red", 19.95]);
  });

  it("supports slices", () => {
    const list = [0, 1, 2, 3, 4, 5];
    expect(values("$[1:3]", list)).toEqual([1, 2]);
    expect(values("$[:2]", list)).toEqual([0, 1]);
    expect(values("$[-2:]", list)).toEqual([4, 5]);
    expect(values("$[::2]", list)).toEqual([0, 2, 4]);
    expect(values("$[::-1]", list)).toEqual([5, 4, 3, 2, 1, 0]);
    expect(values("$[::0]", list)).toEqual([]);
  });

  it("supports recursive descent", () => {
    expect(values("$..price")).toEqual([8.95, 12.99, 8.99, 22.99, 19.95]);
    expect(values("$..book[2].title")).toEqual(["Moby Dick"]);
    expect(values("$..[?(@.isbn)].title")).toEqual(["Moby Dick", "The Lord of the Rings"]);
  });

  it("supports filters with comparisons and logic", () => {
    expect(values("$.store.book[?(@.price < 10)].title")).toEqual(["Sayings of the Century", "Moby Dick"]);
    expect(values("$.store.book[?(@.category == 'fiction' && @.price > 20)].author")).toEqual(["J. R. R. Tolkien"]);
    expect(values("$.store.book[?(@.price > 20 || @.category == 'reference')].title")).toHaveLength(2);
    expect(values("$.store.book[?(!@.isbn)].title")).toHaveLength(2);
    expect(values("$.store.book[?(@.author =~ /^j\\./i)].title")).toEqual(["The Lord of the Rings"]);
    expect(values("$.store.book[?(@.price != 8.95 && (@.price < 9 || @.price > 20))].title")).toEqual(["Moby Dick", "The Lord of the Rings"]);
  });

  it("allows filters to reference the root", () => {
    expect(values("$.store.book[?(@.price < $.store.bicycle.price)].title")).toHaveLength(3);
  });

  it("reports normalized paths", () => {
    expect(paths("$.store.book[?(@.isbn)].title")).toEqual(["$['store']['book'][2]['title']", "$['store']['book'][3]['title']"]);
    expect(paths("$['odd key']")).toEqual(["$['odd key']"]);
  });

  it("does not match inherited properties", () => {
    expect(values("$.constructor", {})).toEqual([]);
    expect(values("$.__proto__", {})).toEqual([]);
  });

  it("throws readable errors with a position", () => {
    expect(() => queryJsonPath({}, "")).toThrow(JsonPathError);
    expect(() => queryJsonPath({}, "store.book")).toThrow(/start with "\$"/);
    expect(() => queryJsonPath({}, "$.a[")).toThrow(JsonPathError);
    expect(() => queryJsonPath({}, "$.a[?(@.b ==)]")).toThrow(JsonPathError);
    expect(() => queryJsonPath({}, "$.a['x")).toThrow(/Unterminated/);
    expect(() => queryJsonPath({}, "$.a[?(@.b =~ /(/)]")).toThrow(/Invalid regular/);
    try {
      queryJsonPath({}, "$.a]");
    } catch (e) {
      expect((e as JsonPathError).position).toBe(3);
    }
  });

  it("caps the number of results", () => {
    const big = Array.from({ length: 12_000 }, (_, i) => i);
    const result = queryJsonPath(big, "$[*]");
    expect(result.matches).toHaveLength(10_000);
    expect(result.truncated).toBe(true);
  });
});
