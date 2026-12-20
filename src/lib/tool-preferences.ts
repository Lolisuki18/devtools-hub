"use client";

import { useCallback, useSyncExternalStore } from "react";

const FAVORITES_KEY = "devtools-hub-favorites";
const RECENTS_KEY = "devtools-hub-recents";
const LANGUAGE_KEY = "devtools-hub-language";
const THEME_KEY = "theme";
const MAX_RECENTS = 5;
const SIDEBAR_KEY = "devtools-hub-sidebar-collapsed";
const TOOL_STATE_PREFIX = "devtools-hub-state:";
const MAX_TOOL_STATE_CHARS = 200_000;
const CHANGE_EVENT = "devtools-hub-prefs-change";
const EMPTY: string[] = [];

export interface ExportedSettings {
  app: "verdbench";
  version: 1;
  favorites: string[];
  recents: string[];
  language?: string;
  theme?: string;
  /** Sidebar categories folded away. Added after v1 shipped; older files simply lack it. */
  collapsedCategories?: string[];
  /** Remembered options and input of each tool, keyed by tool id. Same format the tools store in localStorage. */
  toolState?: Record<string, unknown>;
}

function readList(key: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function writeRaw(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage unavailable (private mode / quota) — preferences simply won't persist
  }
}

function writeList(key: string, list: string[]) {
  writeRaw(key, JSON.stringify(list));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// useSyncExternalStore needs a referentially stable snapshot, so cache by raw string.
const snapshotCache = new Map<string, { raw: string; list: string[] }>();

function getSnapshot(key: string): string[] {
  let raw = "[]";
  try {
    raw = localStorage.getItem(key) ?? "[]";
  } catch {
    return EMPTY;
  }
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) return cached.list;
  const list = readList(key);
  snapshotCache.set(key, { raw, list });
  return list;
}

/** Records a tool visit (most recent first, de-duplicated, capped). */
export function trackToolVisit(toolId: string) {
  const current = readList(RECENTS_KEY);
  if (current[0] === toolId) return;
  writeList(RECENTS_KEY, [toolId, ...current.filter((id) => id !== toolId)].slice(0, MAX_RECENTS));
}

export function toggleFavorite(toolId: string) {
  const current = readList(FAVORITES_KEY);
  writeList(FAVORITES_KEY, current.includes(toolId) ? current.filter((id) => id !== toolId) : [...current, toolId]);
}

function readToolState(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(TOOL_STATE_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (raw) out[key.slice(TOOL_STATE_PREFIX.length)] = JSON.parse(raw);
    }
  } catch {
    // unreadable entries are skipped
  }
  return out;
}

export function buildSettingsExport(): ExportedSettings {
  const read = (key: string) => {
    try {
      return localStorage.getItem(key) ?? undefined;
    } catch {
      return undefined;
    }
  };
  return {
    app: "verdbench",
    version: 1,
    favorites: readList(FAVORITES_KEY),
    recents: readList(RECENTS_KEY),
    language: read(LANGUAGE_KEY),
    theme: read(THEME_KEY),
    collapsedCategories: readList(SIDEBAR_KEY),
    toolState: readToolState(),
  };
}

/** Applies an exported file; returns false if it isn't a valid Verdbench settings file. */
export function applySettingsImport(raw: string, validToolIds: Set<string>): boolean {
  let data: Partial<ExportedSettings>;
  try {
    data = JSON.parse(raw);
  } catch {
    return false;
  }
  // Files exported before the rename carry app: "devforge"; both are accepted.
  const app: unknown = data?.app;
  if (!data || (app !== "verdbench" && app !== "devforge") || data.version !== 1) return false;
  const clean = (list: unknown) =>
    Array.isArray(list) ? list.filter((id): id is string => typeof id === "string" && validToolIds.has(id)) : [];
  writeList(FAVORITES_KEY, clean(data.favorites));
  writeList(RECENTS_KEY, clean(data.recents).slice(0, MAX_RECENTS));
  if (data.language === "vi" || data.language === "en") writeRaw(LANGUAGE_KEY, data.language);
  if (data.theme === "light" || data.theme === "dark" || data.theme === "system") writeRaw(THEME_KEY, data.theme);
  if (Array.isArray(data.collapsedCategories)) writeList(SIDEBAR_KEY, data.collapsedCategories.filter((c): c is string => typeof c === "string").slice(0, 20));
  if (data.toolState && typeof data.toolState === "object" && !Array.isArray(data.toolState)) {
    for (const [id, value] of Object.entries(data.toolState)) {
      if (!validToolIds.has(id)) continue;
      try {
        const json = JSON.stringify(value);
        if (json && json.length <= MAX_TOOL_STATE_CHARS) localStorage.setItem(TOOL_STATE_PREFIX + id, json);
      } catch {
        // skip entries that cannot be stored
      }
    }
  }
  return true;
}

export function useFavorites(): string[] {
  const snap = useCallback(() => getSnapshot(FAVORITES_KEY), []);
  return useSyncExternalStore(subscribe, snap, () => EMPTY);
}

export function useRecents(): string[] {
  const snap = useCallback(() => getSnapshot(RECENTS_KEY), []);
  return useSyncExternalStore(subscribe, snap, () => EMPTY);
}
