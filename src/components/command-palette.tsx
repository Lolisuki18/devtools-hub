"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
  const { dict } = useLanguage();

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
            {toolCategories.map((category) => {
              const tools = toolsRegistry.filter((t) => t.category === category);
              if (tools.length === 0) return null;

              return (
                <React.Fragment key={category}>
                  <CommandSeparator />
                  <CommandGroup heading={dict.categories[category]}>
                    {tools.map((tool) => (
                      <CommandItem key={tool.id} onSelect={() => navigate(tool.href)}>
                        <tool.icon />
                        <span>{dict.tools[tool.id].title}</span>
                        {tool.shortcut && (
                          <CommandShortcut>⌘{tool.shortcut}</CommandShortcut>
                        )}
                      </CommandItem>
                    ))}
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
