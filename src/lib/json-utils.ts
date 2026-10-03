export type JsonPrimitive = string | number | boolean | null;
export interface JsonObject {
  [key: string]: JsonValue;
}
export type JsonArray = JsonValue[];
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

export type ParseResult =
  | { success: true; data: JsonValue }
  | {
      success: false;
      error: { message: string; line?: number; column?: number };
    };

export function safeParseJson(input: string): ParseResult {
  if (!input.trim()) {
    return { success: false, error: { message: "Empty input" } };
  }

  try {
    const data = JSON.parse(input) as JsonValue;
    return { success: true, data };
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
    // Some messages (e.g. "Unexpected token ']', ...") carry neither - the
    // banner then falls back to showing the raw message with no line/column.

    return { success: false, error: { message, line, column } };
  }
}
