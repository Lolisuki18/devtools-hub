import { describe, expect, it } from "vitest";

import { DEFAULT_SLUG_OPTIONS, makeUnique, parseStopWords, removeAccents, slugify, slugifyLines } from "../slug-maker-utils";

describe("slug-maker-utils", () => {
  it("makes a plain slug", () => {
    expect(slugify("Hello, World! It's 2026")).toBe("hello-world-it-s-2026");
    expect(slugify("  --Multiple   spaces__and---dashes  ")).toBe("multiple-spaces-and-dashes");
    expect(slugify("")).toBe("");
    expect(slugify("!!!")).toBe("");
  });

  it("removes Vietnamese and other accents, including đ", () => {
    expect(slugify("Cộng hòa Xã hội Chủ nghĩa Việt Nam")).toBe("cong-hoa-xa-hoi-chu-nghia-viet-nam");
    expect(slugify("Đường Nguyễn Huệ, Quận 1")).toBe("duong-nguyen-hue-quan-1");
    expect(slugify("Crème brûlée à la façon de Zoë")).toBe("creme-brulee-a-la-facon-de-zoe");
    expect(slugify("Straße Łódź Ørsted")).toBe("strasse-lodz-orsted");
    expect(removeAccents("Đ ă â ê ô ơ ư")).toBe("D a a e o o u");
  });

  it("handles composed and decomposed accents the same way", () => {
    expect(slugify("Việt")).toBe(slugify("Việt"));
    expect(slugify("Việt")).toBe("viet");
  });

  it("supports other separators and keeping case", () => {
    expect(slugify("Hello World", { ...DEFAULT_SLUG_OPTIONS, separator: "_" })).toBe("hello_world");
    expect(slugify("Hello World", { ...DEFAULT_SLUG_OPTIONS, separator: "." })).toBe("hello.world");
    expect(slugify("Hello World", { ...DEFAULT_SLUG_OPTIONS, lowercase: false })).toBe("Hello-World");
  });

  it("turns & into and, and drops other symbols", () => {
    expect(slugify("Tom & Jerry")).toBe("tom-and-jerry");
    expect(slugify("C# / .NET @ work")).toBe("c-net-work");
  });

  it("removes stop words after accent folding", () => {
    const options = { ...DEFAULT_SLUG_OPTIONS, stopWords: parseStopWords("The, a; of và") };
    expect(slugify("The Lord of the Rings", options)).toBe("lord-rings");
    expect(slugify("Cà phê và sữa", { ...options, stopWords: parseStopWords("va") })).toBe("ca-phe-sua");
  });

  it("limits the length without splitting a word", () => {
    const options = { ...DEFAULT_SLUG_OPTIONS, maxLength: 12 };
    expect(slugify("the quick brown fox", options)).toBe("the-quick");
    expect(slugify("the quick brown fox", { ...options, maxLength: 15 })).toBe("the-quick-brown");
    expect(slugify("short", options)).toBe("short");
    // A single long word has no separator to cut at, so it is cut in the middle rather than returned empty.
    expect(slugify("internationalization", options)).toBe("internationa");
    // The limit lands exactly at the end of a word.
    expect(slugify("one two three", { ...options, maxLength: 7 })).toBe("one-two");
  });

  it("makes one slug per line and de-duplicates", () => {
    expect(slugifyLines("First Post\n\n  Second Post \r\nFirst Post")).toEqual(["first-post", "second-post", "first-post"]);
    expect(makeUnique(["a", "b", "a", "a"])).toEqual(["a", "b", "a-2", "a-3"]);
    expect(makeUnique(["a", "a"], "_")).toEqual(["a", "a_2"]);
  });
});
