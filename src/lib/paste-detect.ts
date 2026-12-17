import type { ToolId } from "./tools-registry";

export interface PasteSuggestion {
  toolId: ToolId;
  /** Short label of what was recognised, e.g. "JWT". */
  kind: string;
}

const MAX_PROBE = 300_000;

function isJson(text: string): boolean {
  if (text.length > MAX_PROBE || !/^[[{]/.test(text)) return false;
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Guesses what a pasted text is and which tools can take it. Only tools that accept text sent from another tool
 * are suggested (see OpenInMenu / onHandoff), so choosing a suggestion always opens the tool with the text filled in.
 */
export function detectPaste(raw: string): PasteSuggestion[] {
  const text = raw.trim();
  if (text.length < 3) return [];
  const out: PasteSuggestion[] = [];
  const add = (kind: string, ...ids: ToolId[]) => ids.forEach((toolId) => out.push({ toolId, kind }));

  if (/^eyJ[\w-]+\.eyJ[\w-]+\.[\w-]*$/.test(text)) add("JWT", "jwt-decoder");
  else if (/^curl\s/i.test(text)) add("cURL", "curl-to-code");
  else if (/^(?:await\s+)?(?:window\.)?fetch\s*\(/.test(text)) add("fetch()", "fetch-to-curl");
  else if (/^-----BEGIN [A-Z0-9 ]+-----/.test(text)) add("PEM", "pem-decoder");
  else if (isJson(text)) add("JSON", "json-formatter", "json-path-tester", "json-to-code");
  else if (/^(select\b[\s\S]*\bfrom\b|insert\s+into\b|update\b[\s\S]*\bset\b|delete\s+from\b|with\b[\s\S]*\bselect\b|create\s+(table|index|view)\b)/i.test(text)) add("SQL", "sql-formatter");
  else if (/^https?:\/\/\S+$/i.test(text)) add("URL", "url-parser");
  else if (/^\d{10}(\d{3})?$/.test(text)) add("Unix timestamp", "timestamp-converter");

  return out;
}
