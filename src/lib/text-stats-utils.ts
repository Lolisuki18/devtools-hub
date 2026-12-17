export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  bytes: number;
  /** Minutes at 200 words per minute (silent reading); speaking uses 130. */
  readingMinutes: number;
  speakingMinutes: number;
}

export const READING_WPM = 200;
export const SPEAKING_WPM = 130;

/** Counts user-perceived characters (an emoji with a skin tone or a letter plus accent is one). */
export function countCharacters(text: string): number {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    let n = 0;
    for (const _ of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)) {
      void _;
      n++;
    }
    return n;
  }
  return Array.from(text).length;
}

export function countWords(text: string): number {
  if (!text.trim()) return 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    let n = 0;
    for (const seg of new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)) if (seg.isWordLike) n++;
    return n;
  }
  return text.trim().split(/\s+/).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  // A sentence ends with . ! ? … (possibly repeated or followed by a closing quote) then whitespace or the end.
  const ends = trimmed.match(/[.!?…]+["'”’)\]]*(?=\s|$)/g)?.length ?? 0;
  const tail = /[.!?…]["'”’)\]]*$/.test(trimmed) ? 0 : 1; // trailing text without a final mark still counts
  return ends + tail;
}

export function countParagraphs(text: string): number {
  return text.split(/\r?\n\s*\r?\n/).filter((p) => p.trim()).length;
}

export function analyzeText(text: string): TextStats {
  const words = countWords(text);
  return {
    characters: countCharacters(text),
    charactersNoSpaces: countCharacters(text.replace(/\s+/g, "")),
    words,
    sentences: countSentences(text),
    paragraphs: countParagraphs(text),
    lines: text === "" ? 0 : text.split(/\r?\n/).length,
    bytes: new TextEncoder().encode(text).length,
    readingMinutes: words / READING_WPM,
    speakingMinutes: words / SPEAKING_WPM,
  };
}

/** Duration as `1m 05s` / `45s`, rounded to the nearest second. */
export function formatDuration(minutes: number): string {
  const seconds = Math.round(minutes * 60);
  if (seconds <= 0) return "0s";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}

export interface WordFrequency {
  word: string;
  count: number;
}

/** Most frequent words (case-insensitive, words of 2+ letters), ties broken alphabetically. */
export function topWords(text: string, limit = 10): WordFrequency[] {
  const counts = new Map<string, number>();
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  for (const w of words) if (w.length > 1) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit);
}

export type LineOperation = "sort-asc" | "sort-desc" | "unique" | "remove-empty" | "trim" | "reverse";

export const LINE_OPERATIONS: readonly LineOperation[] = ["sort-asc", "sort-desc", "unique", "remove-empty", "trim", "reverse"];

/** Applies one line-based operation. Sorting is locale-aware and numeric-aware (`item2` before `item10`). */
export function transformLines(text: string, operation: LineOperation): string {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  let out: string[];
  switch (operation) {
    case "sort-asc":
      out = [...lines].sort(collator.compare);
      break;
    case "sort-desc":
      out = [...lines].sort((a, b) => collator.compare(b, a));
      break;
    case "unique": {
      const seen = new Set<string>();
      out = lines.filter((l) => (seen.has(l) ? false : (seen.add(l), true)));
      break;
    }
    case "remove-empty":
      out = lines.filter((l) => l.trim() !== "");
      break;
    case "trim":
      out = lines.map((l) => l.trim());
      break;
    case "reverse":
      out = [...lines].reverse();
      break;
  }
  return out.join(eol);
}
