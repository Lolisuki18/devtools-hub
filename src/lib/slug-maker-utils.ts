export type SlugSeparator = "-" | "_" | ".";

export interface SlugOptions {
  separator: SlugSeparator;
  lowercase: boolean;
  /** 0 means no limit. The slug is cut at a separator so a word is never split in the middle. */
  maxLength: number;
  /** Words to drop (e.g. "the", "and"), compared case-insensitively after accents are removed. */
  stopWords: string[];
}

export const DEFAULT_SLUG_OPTIONS: SlugOptions = { separator: "-", lowercase: true, maxLength: 0, stopWords: [] };

/** Letters that Unicode normalisation cannot decompose into base letter + accent. */
const SPECIAL: Record<string, string> = {
  đ: "d", Đ: "D", ø: "o", Ø: "O", ł: "l", Ł: "L", ß: "ss", æ: "ae", Æ: "AE", œ: "oe", Œ: "OE", þ: "th", Þ: "TH", ð: "d", Ð: "D",
};

export function removeAccents(text: string): string {
  return text
    .replace(/[đĐøØłŁßæÆœŒþÞðÐ]/g, (c) => SPECIAL[c] ?? c)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function parseStopWords(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((w) => removeAccents(w).toLowerCase())
    .filter(Boolean);
}

/** Converts one line of text to a slug: ASCII letters and digits joined by the separator. */
export function slugify(input: string, options: SlugOptions = DEFAULT_SLUG_OPTIONS): string {
  const { separator, lowercase, maxLength, stopWords } = options;
  const plain = removeAccents(input).replace(/&/g, " and ");
  let words = plain.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (stopWords.length > 0) {
    const stop = new Set(stopWords);
    words = words.filter((w) => !stop.has(w.toLowerCase()));
  }
  if (lowercase) words = words.map((w) => w.toLowerCase());
  let slug = words.join(separator);
  if (maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength);
    // Drop the partial last word unless that would leave nothing.
    const cut = slug.lastIndexOf(separator);
    const nextChar = words.join(separator)[maxLength];
    if (nextChar !== undefined && nextChar !== separator && cut > 0) slug = slug.slice(0, cut);
    slug = slug.replace(new RegExp(`[${separator === "-" ? "\\-" : separator === "." ? "\\." : "_"}]+$`), "");
  }
  return slug;
}

/** One slug per non-empty input line. */
export function slugifyLines(input: string, options: SlugOptions = DEFAULT_SLUG_OPTIONS): string[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => slugify(line, options));
}

/** Appends -2, -3… to repeated slugs so every one is unique (what CMSs do for duplicate titles). */
export function makeUnique(slugs: string[], separator: SlugSeparator = "-"): string[] {
  const seen = new Map<string, number>();
  return slugs.map((slug) => {
    const count = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, count);
    return count === 1 ? slug : `${slug}${separator}${count}`;
  });
}
