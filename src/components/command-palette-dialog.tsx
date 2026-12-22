"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Globe, Info, Keyboard, LayoutDashboard, Moon, Monitor, Newspaper, Play, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { STRINGS } from "./command-palette.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { detectPaste } from "@/lib/paste-detect";
import { queueHandoff } from "@/lib/tool-handoff";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { toolCategories, toolsRegistry } from "@/lib/tools-registry";
import { searchScore, toolSearchParts } from "@/lib/tool-search";
import { useLanguage } from "@/components/language-provider";
import { ModKey } from "@/components/shared/mod-key";
import { useFavorites, useRecents } from "@/lib/tool-preferences";

/** The cmdk-based palette UI. Loaded on demand by CommandPaletteProvider so cmdk stays out of the initial bundle. */
export default function CommandPaletteDialog({
  open,
  onOpenChange,
  search,
  onSearchChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  search: string;
  onSearchChange: (search: string) => void;
}) {
  const ui = useToolStrings(STRINGS);
  const router = useRouter();
  const { dict, language, setLanguage } = useLanguage();
  const { setTheme } = useTheme();
  const favorites = useFavorites();
  const recents = useRecents();
  const suggestions = detectPaste(search).flatMap((s) => {
    const tool = toolsRegistry.find((t) => t.id === s.toolId);
    return tool ? [{ ...s, tool }] : [];
  });

  // cmdk 1.x never moves its groups by score, so the category holding the best match is put first here.
  const categoryScore = (category: (typeof toolCategories)[number]) =>
    Math.max(0, ...toolsRegistry.filter((t) => t.category === category).map((t) => searchScore(search, toolSearchParts(t.id, dict.tools[t.id].title, dict.tools[t.id].description))));
  const categories = search.trim() ? [...toolCategories].sort((a, b) => categoryScore(b) - categoryScore(a)) : toolCategories;

  function toolItem(prefix: string, tool: (typeof toolsRegistry)[number]) {
    const title = dict.tools[tool.id].title;
    return (
      <CommandItem
        key={`${prefix}-${tool.id}`}
        value={`${prefix}-${tool.id}`}
        keywords={[...toolSearchParts(tool.id, title, dict.tools[tool.id].description), dict.categories[tool.category], tool.href.slice(1)]}
        onSelect={() => navigate(tool.href)}
      >
        <tool.icon />
        <span>{title}</span>
        {tool.shortcut && <CommandShortcut><ModKey />{tool.shortcut}</CommandShortcut>}
      </CommandItem>
    );
  }

  const favoriteTools = favorites.flatMap((id) => toolsRegistry.find((t) => t.id === id) ?? []);
  const recentTools = recents
    .filter((id) => !favorites.includes(id))
    .flatMap((id) => toolsRegistry.find((t) => t.id === id) ?? []);

  function openWithText(toolId: string, href: string) {
    queueHandoff(toolId, search.trim());
    navigate(href);
  }

  // Words that make an action findable in either language, so "dark" and "toi" both find the dark theme.
  function actionItem(id: string, label: string, keywords: string[], Icon: typeof Sun, run: () => void) {
    return (
      <CommandItem key={id} value={`action-${id}`} keywords={[label, "", ...keywords]} onSelect={() => { onOpenChange(false); run(); }}>
        <Icon />
        <span>{label}</span>
      </CommandItem>
    );
  }

  // Read when the palette renders (it mounts fresh each time it opens), so it reflects the page behind it.
  const mainAction = typeof document === "undefined" ? null : document.querySelector<HTMLButtonElement>("button[data-primary-action]:not([disabled])");

  function navigate(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  return (
      <CommandDialog open={open} onOpenChange={onOpenChange}>
        <Command filter={(value, query, keywords) => searchScore(query, keywords?.length ? keywords : [value, ""])}>
          <CommandInput placeholder={dict.commandPalette.inputPlaceholder} value={search} onValueChange={onSearchChange} />
          <CommandList>
            {suggestions.length === 0 && <CommandEmpty>{dict.commandPalette.empty}</CommandEmpty>}
            {suggestions.length > 0 && (
              <CommandGroup heading={ui.suggestions} forceMount>
                {suggestions.map(({ tool, kind }) => (
                  <CommandItem key={`paste-${tool.id}`} value={`paste-${tool.id}`} forceMount onSelect={() => openWithText(tool.id, tool.href)}>
                    <tool.icon />
                    <span>{fmt(ui.openWith, { tool: dict.tools[tool.id].title, kind })}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading={dict.commandPalette.navigate}>
              <CommandItem onSelect={() => navigate("/")}>
                <LayoutDashboard />
                <span>{dict.common.dashboard}</span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading={ui.actions}>
              {mainAction && actionItem("run", ui.runMain, ["run", "chay", "format", "generate"], Play, () => setTimeout(() => mainAction.click(), 50))}
              {actionItem("theme-light", ui.themeLight, ["theme", "sang", "light", "giao dien"], Sun, () => setTheme("light"))}
              {actionItem("theme-dark", ui.themeDark, ["theme", "toi", "dark", "giao dien"], Moon, () => setTheme("dark"))}
              {actionItem("theme-system", ui.themeSystem, ["theme", "he thong", "system", "auto", "giao dien"], Monitor, () => setTheme("system"))}
              {language !== "vi" && actionItem("lang-vi", ui.langVi, ["language", "ngon ngu", "vietnamese", "tieng viet", "vi"], Globe, () => setLanguage("vi"))}
              {language !== "en" && actionItem("lang-en", ui.langEn, ["language", "ngon ngu", "english", "tieng anh", "en"], Globe, () => setLanguage("en"))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading={ui.pages}>
              {actionItem("shortcuts", ui.shortcuts, ["keyboard", "phim tat", "hotkey", "shortcut"], Keyboard, () => router.push("/shortcuts"))}
              {actionItem("changelog", ui.changelog, ["changelog", "nhat ky", "release", "version", "phien ban"], Newspaper, () => router.push("/changelog"))}
              {actionItem("about", ui.about, ["about", "gioi thieu", "contact", "lien he"], Info, () => router.push("/about"))}
            </CommandGroup>
            {favoriteTools.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading={ui.favorites}>
                  {favoriteTools.map((tool) => toolItem("fav", tool))}
                </CommandGroup>
              </>
            )}
            {recentTools.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading={ui.recent}>
                  {recentTools.map((tool) => toolItem("recent", tool))}
                </CommandGroup>
              </>
            )}
            {categories.map((category) => {
              const tools = toolsRegistry.filter((t) => t.category === category);
              if (tools.length === 0) return null;

              return (
                <React.Fragment key={category}>
                  <CommandSeparator />
                  <CommandGroup heading={dict.categories[category]}>
                    {tools.map((tool) => toolItem("tool", tool))}
                  </CommandGroup>
                </React.Fragment>
              );
            })}
          </CommandList>
        </Command>
      </CommandDialog>
  );
}
