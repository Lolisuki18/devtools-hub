import { describe, expect, it } from "vitest";

import {
  analyzeText,
  countCharacters,
  countParagraphs,
  countSentences,
  countWords,
  formatDuration,
  topWords,
  transformLines,
} from "../text-stats-utils";

describe("text-stats-utils", () => {
  it("counts characters the way people see them", () => {
    expect(countCharacters("")).toBe(0);
    expect(countCharacters("abc")).toBe(3);
    expect(countCharacters("Việt")).toBe(4);
    expect(countCharacters("é")).toBe(1); // e + combining accent is one visible character
    expect(countCharacters("👍🏽")).toBe(1); // emoji with skin tone
    expect(countCharacters("👨‍👩‍👧")).toBe(1); // family emoji joined with zero-width joiners
  });

  it("counts words, including Vietnamese and punctuation", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
    expect(countWords("Hello, world!")).toBe(2);
    expect(countWords("Xin chào các bạn")).toBe(4);
    expect(countWords("don't stop-believing 3.14")).toBe(4);
    expect(countWords("one\ntwo\tthree")).toBe(3);
  });

  it("counts sentences", () => {
    expect(countSentences("")).toBe(0);
    expect(countSentences("Hello.")).toBe(1);
    expect(countSentences("Hello. How are you? Fine!")).toBe(3);
    expect(countSentences("No final mark")).toBe(1);
    expect(countSentences("Wait... what?!")).toBe(2);
    expect(countSentences('He said "stop." Then left.')).toBe(2);
    expect(countSentences("Version 3.14 is out. Try it")).toBe(2);
  });

  it("counts paragraphs", () => {
    expect(countParagraphs("")).toBe(0);
    expect(countParagraphs("one")).toBe(1);
    expect(countParagraphs("one\ntwo")).toBe(1);
    expect(countParagraphs("one\n\ntwo\n  \n\nthree")).toBe(3);
    expect(countParagraphs("\n\n\n")).toBe(0);
  });

  it("measures bytes in UTF-8, not characters", () => {
    expect(analyzeText("abc").bytes).toBe(3);
    expect(analyzeText("Việt").bytes).toBe(6);
    expect(analyzeText("👍").bytes).toBe(4);
  });

  it("analyzes a text end to end", () => {
    const stats = analyzeText("Hello world.\nSecond line here!");
    expect(stats).toMatchObject({ characters: 30, charactersNoSpaces: 26, words: 5, sentences: 2, paragraphs: 1, lines: 2 });
    expect(stats.readingMinutes).toBeCloseTo(5 / 200);
    expect(stats.speakingMinutes).toBeCloseTo(5 / 130);
    expect(analyzeText("")).toMatchObject({ characters: 0, words: 0, sentences: 0, paragraphs: 0, lines: 0, bytes: 0 });
  });

  it("formats durations", () => {
    expect(formatDuration(0)).toBe("0s");
    expect(formatDuration(0.75)).toBe("45s");
    expect(formatDuration(1.0833)).toBe("1m 05s");
    expect(formatDuration(10)).toBe("10m 00s");
  });

  it("finds the most frequent words", () => {
    const top = topWords("The cat and the dog. The CAT sat; a dog's bed. I", 3);
    expect(top).toEqual([
      { word: "the", count: 3 },
      { word: "cat", count: 2 },
      { word: "and", count: 1 },
    ]);
    expect(topWords("")).toEqual([]);
    expect(topWords("Việt Nam việt")[0]).toEqual({ word: "việt", count: 2 });
  });

  it("sorts lines naturally and case-insensitively", () => {
    expect(transformLines("item10\nitem2\nItem1", "sort-asc")).toBe("Item1\nitem2\nitem10");
    expect(transformLines("b\nC\na", "sort-desc")).toBe("C\nb\na");
  });

  it("removes duplicates keeping the first, and empty lines", () => {
    expect(transformLines("a\nb\na\nc\nb", "unique")).toBe("a\nb\nc");
    expect(transformLines("a\n\n  \nb", "remove-empty")).toBe("a\nb");
  });

  it("trims and reverses lines and keeps the line ending style", () => {
    expect(transformLines("  a  \r\n b ", "trim")).toBe("a\r\nb");
    expect(transformLines("1\n2\n3", "reverse")).toBe("3\n2\n1");
    expect(transformLines("", "sort-asc")).toBe("");
  });
});
