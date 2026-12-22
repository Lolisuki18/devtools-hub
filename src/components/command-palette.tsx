"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";

import { toolsRegistry } from "@/lib/tools-registry";
import { trackToolVisit } from "@/lib/tool-preferences";

interface CommandPaletteContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

// Loaded the first time the palette opens, so cmdk and the dialog stay out of the initial bundle.
const CommandPaletteDialog = dynamic(() => import("@/components/command-palette-dialog"), { ssr: false });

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
  const [open, setOpenState] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const setOpen = React.useCallback((next: boolean) => {
    if (next) setSearch("");
    setOpenState(next);
  }, []);
  const [mounted, setMounted] = React.useState(false);

  // Adjusting state during render (not in an effect): the dialog bundle is requested the first time it opens.
  if (open && !mounted) setMounted(true);
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    const visited = toolsRegistry.find((t) => t.href === pathname);
    if (visited) trackToolVisit(visited.id);
  }, [pathname]);

  React.useEffect(() => {
    function isTyping(target: HTMLElement | null) {
      return !!target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable);
    }

    function handleKeyDown(event: KeyboardEvent) {
      // The first open downloads the dialog: keep what is typed until its search box has the focus.
      if (open && !document.activeElement?.closest("[role=dialog]") && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setSearch((text) => text + event.key);
        return;
      }
      // "/" opens the palette from any page (the home page uses it to focus its own search box instead).
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && pathname !== "/") {
        if (!isTyping(event.target as HTMLElement | null) && !document.querySelector("[role=dialog]")) {
          event.preventDefault();
          setOpen(true);
        }
        return;
      }
      // "?" opens the shortcuts reference. It is a plain key, so it never fires while typing or with a dialog open.
      if (event.key === "?" && !event.metaKey && !event.ctrlKey && !event.altKey && pathname !== "/shortcuts") {
        if (!isTyping(event.target as HTMLElement | null) && !document.querySelector("[role=dialog]")) {
          event.preventDefault();
          router.push("/shortcuts");
        }
        return;
      }
      if (!(event.metaKey || event.ctrlKey)) return;

      if (event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!open);
        return;
      }

      // Do NOT intercept when focused in inputs, textareas, or contentEditable
      if (isTyping(event.target as HTMLElement | null)) return;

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
  }, [router, pathname, open, setOpen]);

  return (
    <CommandPaletteContext.Provider value={{ open, setOpen }}>
      {children}
      {mounted && <CommandPaletteDialog open={open} onOpenChange={setOpen} search={search} onSearchChange={setSearch} />}
    </CommandPaletteContext.Provider>
  );
}
