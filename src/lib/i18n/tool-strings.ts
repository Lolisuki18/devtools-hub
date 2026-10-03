"use client";

import { useLanguage } from "@/components/language-provider";

/** Strings for one tool in both languages. `en` must define exactly the keys of `vi` (enforced by the type system). */
export interface ToolStrings<T extends Record<string, string>> {
  vi: T;
  en: Record<keyof T, string>;
}

export function defineToolStrings<T extends Record<string, string>>(vi: T, en: Record<keyof T, string>): ToolStrings<T> {
  return { vi, en };
}

/** Resolves a tool's strings for the active language. */
export function useToolStrings<T extends Record<string, string>>(strings: ToolStrings<T>): Record<keyof T, string> {
  const { language } = useLanguage();
  return language === "vi" ? strings.vi : strings.en;
}

/** Fills `{name}` placeholders in a dictionary string, e.g. fmt("Downloaded {filename}", { filename }). */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}
