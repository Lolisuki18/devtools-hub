export type CaseStyle =
  | "camel"
  | "pascal"
  | "snake"
  | "constant"
  | "kebab"
  | "train"
  | "dot"
  | "path"
  | "sentence"
  | "title"
  | "lower"
  | "upper";

export const CASE_STYLES: readonly CaseStyle[] = ["camel", "pascal", "snake", "constant", "kebab", "train", "dot", "path", "sentence", "title", "lower", "upper"];

/**
 * Splits an identifier or phrase into lower-case words. Handles separators (space, `_`, `-`, `.`, `/`), camel/Pascal
 * boundaries (`fooBar`) and acronyms (`HTTPServer` -> http, server). Letters and digits stay together (`v2`).
 */
export function splitWords(input: string): string[] {
  const spaced = input
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2");
  return spaced
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);

export function convertWords(words: string[], style: CaseStyle): string {
  switch (style) {
    case "camel":
      return words.map((w, i) => (i === 0 ? w : cap(w))).join("");
    case "pascal":
      return words.map(cap).join("");
    case "snake":
      return words.join("_");
    case "constant":
      return words.join("_").toUpperCase();
    case "kebab":
      return words.join("-");
    case "train":
      return words.map(cap).join("-");
    case "dot":
      return words.join(".");
    case "path":
      return words.join("/");
    case "sentence":
      return cap(words.join(" "));
    case "title":
      return words.map(cap).join(" ");
    case "lower":
      return words.join(" ");
    case "upper":
      return words.join(" ").toUpperCase();
  }
}

/** Converts every non-empty line separately, so a list of identifiers can be converted in one go. */
export function convertCase(input: string, style: CaseStyle): string {
  return input
    .split(/\r?\n/)
    .map((line) => (line.trim() ? convertWords(splitWords(line), style) : ""))
    .join("\n");
}

export interface CaseConverterResult {
  output: string;
}

export function runCaseConverter(input: string, style: CaseStyle = "camel"): CaseConverterResult {
  return { output: convertCase(input, style) };
}
