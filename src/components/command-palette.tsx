"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard } from "lucide-react";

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
import { useLanguage } from "@/components/language-provider";
import { trackToolVisit, useFavorites, useRecents } from "@/lib/tool-preferences";

interface CommandPaletteContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const CommandPaletteContext = React.createContext<CommandPaletteContextValue | null>(
  null
);

export function useCommandPalette() {
  const context = React.useContext(CommandPaletteContext);
  if (!context) {
    throw new Error("useCommandPalette must be used within CommandPaletteProvider");
  }
  return context;
}

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { dict, language } = useLanguage();
  const pathname = usePathname();
  const favorites = useFavorites();
  const recents = useRecents();

  React.useEffect(() => {
    const visited = toolsRegistry.find((t) => t.href === pathname);
    if (visited) trackToolVisit(visited.id);
  }, [pathname]);

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey)) return;

      if (event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }

      // Do NOT intercept when focused in inputs, textareas, or contentEditable
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      // ONLY allow digit keys 0-9 for navigation to prevent breaking
      // universal shortcuts (Ctrl+C copy, Ctrl+V paste, Ctrl+A, Ctrl+S, etc.)
      if (!/^[0-9]$/.test(event.key)) {
        return;
      }

      const tool = toolsRegistry.find((t) => t.shortcut === event.key);
      if (tool) {
        event.preventDefault();
        router.push(tool.href);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  function toolItem(prefix: string, tool: (typeof toolsRegistry)[number]) {
    const title = dict.tools[tool.id].title;
    return (
      <CommandItem
        key={`${prefix}-${tool.id}`}
        value={`${prefix}-${tool.id}`}
        keywords={[title, tool.id, dict.tools[tool.id].description, dict.categories[tool.category], tool.href.slice(1)]}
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
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandPaletteContext.Provider value={{ open, setOpen }}>
      {children}
      <CommandDialog open={open} onOpenChange={setOpen}>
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
                <CommandGroup heading={language === "vi" ? "Yêu thích" : "Favorites"}>
                  {favoriteTools.map((tool) => toolItem("fav", tool))}
                </CommandGroup>
              </>
            )}
            {recentTools.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading={language === "vi" ? "Gần đây" : "Recent"}>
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
    </CommandPaletteContext.Provider>
  );
}
