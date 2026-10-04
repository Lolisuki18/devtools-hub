"use client";

import { useCallback, useSyncExternalStore } from "react";

const FAVORITES_KEY = "devtools-hub-favorites";
const RECENTS_KEY = "devtools-hub-recents";
const LANGUAGE_KEY = "devtools-hub-language";
const THEME_KEY = "theme";
const MAX_RECENTS = 5;
const CHANGE_EVENT = "devtools-hub-prefs-change";
const EMPTY: string[] = [];

export interface ExportedSettings {
  app: "verdbench";
  version: 1;
  favorites: string[];
  recents: string[];
  language?: string;
  theme?: string;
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
