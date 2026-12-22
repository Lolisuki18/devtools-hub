export type JsonPrimitive = string | number | boolean | null;
export interface JsonObject {
  [key: string]: JsonValue;
}
export type JsonArray = JsonValue[];
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

export type ParseResult =
  | { success: true; data: JsonValue }
  | { success: false; error: { message: string; line?: number; column?: number } };

const RAW_NUMBER = "\u0000num:";
const STRING_OR_NUMBER = /"[^"\\]*(?:\\.[^"\\]*)*"|-?\d[\d.eE+-]*/g;

/**
 * JSON.parse, except that a number JavaScript would rewrite (12345678901234567890, 1.0, 1e3) is kept as a marked
 * string holding its original digits. Read it back with `rawNumber`.
 */
export function parseJsonLossless(text: string): JsonValue {
  JSON.parse(text); // report syntax errors at their position in the original text
  return JSON.parse(
    text.replace(STRING_OR_NUMBER, (token) =>
      token.startsWith('"') || String(Number(token)) === token ? token : JSON.stringify(RAW_NUMBER + token)
    )
  ) as JsonValue;
}

/** The original digits when `value` is a number marked by parseJsonLossless, else null. */
export function rawNumber(value: JsonValue): string | null {
  return typeof value === "string" && value.startsWith(RAW_NUMBER) ? value.slice(RAW_NUMBER.length) : null;
}

/** JSON.stringify for parseJsonLossless data: marked numbers are written with their original digits. */
export function stringifyLossless(data: JsonValue, indent = 2): string {
  return JSON.stringify(data, null, indent).replace(/"\\u0000num:([\d.eE+-]+)"/g, "$1");
}

/** Re-indents JSON text without changing its numbers. Throws on invalid JSON, like JSON.parse. */
export function formatJson(text: string, indent = 2): string {
  return stringifyLossless(parseJsonLossless(text), indent);
}

export function safeParseJson(input: string): ParseResult {
  if (!input.trim()) {
    return { success: false, error: { message: "Empty input" } };
  }

  try {
    return { success: true, data: parseJsonLossless(input) };
  } catch (e: unknown) {
    let line: number | undefined;
    let column: number | undefined;
    const message = e instanceof Error ? e.message : "Invalid JSON format";

    // Newer V8 (Node 20+ / recent Chrome) often reports the line/column directly,
    // e.g. "... in JSON at position 7 (line 1 column 8)".
    const lineColumnMatch = message.match(/line (\d+) column (\d+)/);
    // Older V8 only gives a character offset, e.g. "Unexpected token } in JSON at position 25".
    const positionMatch = message.match(/at position (\d+)/);

    if (lineColumnMatch) {
      line = parseInt(lineColumnMatch[1], 10);
      column = parseInt(lineColumnMatch[2], 10);
    } else if (positionMatch && positionMatch[1]) {
      const position = parseInt(positionMatch[1], 10);
      const textUpToError = input.substring(0, position);
      const lines = textUpToError.split("\n");

      line = lines.length;
      column = lines[lines.length - 1].length + 1; // +1 because columns are usually 1-indexed
    }
    // Some messages (e.g. "Unexpected token ']', ...") carry neither — the
    // banner then falls back to showing the raw message with no line/column.

    return { success: false, error: { message, line, column } };
  }
}
