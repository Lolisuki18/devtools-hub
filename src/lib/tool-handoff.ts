/**
 * Passing text from one tool to another ("Open in…"). The text goes through sessionStorage only: it never reaches a
 * URL, so it cannot end up in history, a share link or a log, and it disappears with the tab.
 */
const KEY = "devtools-hub-handoff";
const MAX_AGE_MS = 30_000;
const MAX_LENGTH = 600_000;

interface Handoff {
  to: string;
  text: string;
  at: number;
}

export function queueHandoff(toolId: string, text: string, now = Date.now()): boolean {
  if (text.length > MAX_LENGTH) return false;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ to: toolId, text, at: now } satisfies Handoff));
    return true;
  } catch {
    return false; // storage unavailable or full
  }
}

/** Takes the pending text for this tool (once). Anything addressed to another tool, or older than 30 s, is ignored. */
export function consumeHandoff(toolId: string, now = Date.now()): string | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Handoff>;
    if (data.to !== toolId) return null; // keep it: it is meant for the tool still loading
    sessionStorage.removeItem(KEY);
    if (typeof data.text !== "string" || typeof data.at !== "number" || now - data.at > MAX_AGE_MS) return null;
    return data.text;
  } catch {
    return null;
  }
}
