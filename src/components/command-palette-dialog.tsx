"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard } from "lucide-react";

import { STRINGS } from "./command-palette.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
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
import { normalizeSearch, toolSearchParts } from "@/lib/tool-search";
import { useLanguage } from "@/components/language-provider";
import { useFavorites, useRecents } from "@/lib/tool-preferences";

/** The cmdk-based palette UI. Loaded on demand by CommandPaletteProvider so cmdk stays out of the initial bundle. */
export default function CommandPaletteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const ui = useToolStrings(STRINGS);
  const router = useRouter();
  const { dict } = useLanguage();
  const favorites = useFavorites();
  const recents = useRecents();

  function toolItem(prefix: string, tool: (typeof toolsRegistry)[number]) {
    const title = dict.tools[tool.id].title;
    return (
      <CommandItem
        key={`${prefix}-${tool.id}`}
        value={`${prefix}-${tool.id}`}
        keywords={[...toolSearchParts(tool.id, title, dict.tools[tool.id].description), normalizeSearch(title), dict.categories[tool.category], tool.href.slice(1)]}
        onSelect={() => navigate(tool.href)}
      >
        <tool.icon />
        <span>{title}</span>
        {tool.shortcut && <CommandShortcut>⌘{tool.shortcut}</CommandShortcut>}
      </CommandItem>
    );
  }

  const favoriteTools = favorites.flatMap((id) => toolsRegistry.find((t) => t.id === id) ?? []);
  const recentTools = recents
    .filter((id) => !favorites.includes(id))
    .flatMap((id) => toolsRegistry.find((t) => t.id === id) ?? []);

  function navigate(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  return (
      <CommandDialog open={open} onOpenChange={onOpenChange}>
        <Command>
          <CommandInput placeholder={dict.commandPalette.inputPlaceholder} />
          <CommandList>
            <CommandEmpty>{dict.commandPalette.empty}</CommandEmpty>
            <CommandGroup heading={dict.commandPalette.navigate}>
              <CommandItem onSelect={() => navigate("/")}>
                <LayoutDashboard />
                <span>{dict.common.dashboard}</span>
              </CommandItem>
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
            {toolCategories.map((category) => {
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
