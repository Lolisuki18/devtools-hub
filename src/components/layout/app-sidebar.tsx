"use client";

import { STRINGS } from "./app-sidebar.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { ModKey } from "@/components/shared/mod-key";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Download, Eraser, Search, Star, Upload } from "lucide-react";
import { TelegramLink, TelegramQrButton } from "@/components/shared/telegram-contact";
import { toast } from "sonner";
import { clearPersistedToolState } from "@/lib/persist-state";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { toolCategories, toolsRegistry } from "@/lib/tools-registry";
import { useCommandPalette } from "@/components/command-palette";
import { useLanguage } from "@/components/language-provider";
import {
  applySettingsImport,
  buildSettingsExport,
  toggleFavorite,
  useFavorites,
} from "@/lib/tool-preferences";
import { cn } from "@/lib/utils";

import { BrandLogo } from "@/components/layout/brand-logo";
import { InstallAppButton } from "@/components/layout/install-app-button";

const COLLAPSED_KEY = "devtools-hub-sidebar-collapsed";

/** Categories the user folded away in the sidebar, remembered between visits. */
function useCollapsedCategories() {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
      if (Array.isArray(raw)) setCollapsed(raw.filter((v): v is string => typeof v === "string"));
    } catch {
      // unreadable: start with everything open
    }
  }, []);
  const toggle = useCallback((category: string) => {
    setCollapsed((current) => {
      const next = current.includes(category) ? current.filter((c) => c !== category) : [...current, category];
      try {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        // best effort
      }
      return next;
    });
  }, []);
  return { collapsed, toggle };
}

export function AppSidebar() {
  const ui = useToolStrings(STRINGS);
  const pathname = usePathname();
  const { setOpen: setCommandOpen } = useCommandPalette();
  const { dict } = useLanguage();
  const { setOpen: setSidebarOpen, setOpenMobile } = useSidebar();
  const prevPathnameRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const favorites = useFavorites();
  const { collapsed, toggle: toggleCategory } = useCollapsedCategories();

  // Automatically close sidebar once on any non-tool page route transition.
  // This covers legal pages, changelog, shortcuts, 404, error pages, and any future pages.
  // The user can still manually open the sidebar after it has been auto-closed.
  useEffect(() => {
    const toolHrefs = new Set(toolsRegistry.map((t) => t.href));
    const isToolOrHome = pathname === "/" || toolHrefs.has(pathname);

    if (!isToolOrHome && prevPathnameRef.current !== pathname) {
      setSidebarOpen(false);
      setOpenMobile(false);
    }
    prevPathnameRef.current = pathname;
  }, [pathname, setSidebarOpen, setOpenMobile]);

  const handleLegalNavClick = () => {
    setSidebarOpen(false);
    setOpenMobile(false);
  };

  const handleExportSettings = () => {
    const blob = new Blob([JSON.stringify(buildSettingsExport(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "verdbench-settings.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSettings = async (file: File | undefined) => {
    if (!file) return;
    const ok = applySettingsImport(await file.text(), new Set(toolsRegistry.map((t) => t.id)));
    if (ok) {
      toast.success(ui.settingsImported);
      setTimeout(() => window.location.reload(), 600);
    } else {
      toast.error(ui.invalidSettingsFile);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const renderTool = (tool: (typeof toolsRegistry)[number], keyPrefix: string) => {
    const isActive = pathname === tool.href;
    const isFavorite = favorites.includes(tool.id);
    const title = dict.tools[tool.id].title;
    return (
      <SidebarMenuItem key={`${keyPrefix}-${tool.id}`}>
        <SidebarMenuButton
          isActive={isActive}
          tooltip={title}
          render={<Link href={tool.href} />}
          className={cn(
            "border-l-2 border-transparent pr-8 transition-colors",
            // Room for the "Ctrl+1" badge.
            tool.shortcut && !isFavorite && "md:pr-14 md:group-has-data-[sidebar=menu-action]/menu-item:pr-14",
            isActive && "border-primary bg-gradient-to-r from-primary/10 to-transparent font-medium",
          )}
        >
          <tool.icon className="size-4 shrink-0" />
          <span className="truncate" title={title}>
            {title}
          </span>
        </SidebarMenuButton>
        <SidebarMenuAction
          showOnHover={!isFavorite}
          onClick={() => toggleFavorite(tool.id)}
          aria-label={
            isFavorite
              ? ui.removeFromFavorites
              : ui.addToFavorites
          }
          aria-pressed={isFavorite}
        >
          <Star className={cn(isFavorite && "fill-amber-400 text-amber-400")} />
        </SidebarMenuAction>
        {tool.shortcut ? (
          <SidebarMenuBadge
            className={cn(
              // Hidden whenever the star is shown (see showOnHover in SidebarMenuAction): hover, focus, and always on phones.
              "font-mono text-[10px] text-muted-foreground group-hover/menu-item:opacity-0 group-focus-within/menu-item:opacity-0 max-md:hidden",
              isFavorite && "opacity-0",
            )}
          >
            <ModKey />{tool.shortcut}
          </SidebarMenuBadge>
        ) : null}
      </SidebarMenuItem>
    );
  };

  const favoriteTools = favorites.flatMap((id) => toolsRegistry.find((tool) => tool.id === id) ?? []);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <BrandLogo size={28} withGlow />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-[15px] tracking-tight text-foreground">
                  Verd<span className="text-gradient-brand">bench</span>
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  v1.4.0
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <button
          onClick={() => setCommandOpen(true)}
          className="mt-2 flex items-center gap-2 rounded-md border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground group-data-[collapsible=icon]:hidden"
        >
          <Search className="size-3.5" />
          <span className="flex-1 text-left">{dict.common.searchTools}</span>
          <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
            <ModKey />K
          </kbd>
        </button>
      </SidebarHeader>
      <SidebarContent>
        {favoriteTools.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>{ui.favorites}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>{favoriteTools.map((tool) => renderTool(tool, "fav"))}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {toolCategories.map((category) => {
          const tools = toolsRegistry.filter((t) => t.category === category);
          if (tools.length === 0) return null;

          // The group holding the current tool never folds, so the active page is always visible.
          const hasActive = tools.some((t) => t.href === pathname);
          const isCollapsed = collapsed.includes(category) && !hasActive;

          return (
            <SidebarGroup key={category}>
              <SidebarGroupLabel
                render={
                  <button
                    type="button"
                    aria-expanded={!isCollapsed}
                    aria-controls={`sidebar-cat-${category}`}
                    onClick={() => toggleCategory(category)}
                    className="flex w-full cursor-pointer items-center justify-between hover:text-foreground"
                  />
                }
              >
                <span>{dict.categories[category]}</span>
                <ChevronDown className={cn("size-3.5 transition-transform", isCollapsed && "-rotate-90")} aria-hidden />
              </SidebarGroupLabel>
              <SidebarGroupContent id={`sidebar-cat-${category}`} hidden={isCollapsed}>
                <SidebarMenu>
                  {tools.map((tool) => renderTool(tool, "tool"))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator className="mb-1" />
        <div className="flex flex-col gap-1.5 px-1 py-1 text-[11px] text-muted-foreground group-data-[collapsible=icon]:hidden">
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-1">
              <TelegramLink className="transition-colors hover:text-foreground" iconClassName="text-emerald-700 dark:text-emerald-400" title={ui.contactTitle} />
              <TelegramQrButton iconOnly className="size-6 shrink-0" />
            </div>
            <span className="font-mono text-[10px] shrink-0">v1.4.0</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 text-[10.5px] text-muted-foreground">
            <button
              type="button"
              onClick={handleExportSettings}
              className="flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <Download className="size-3" />
              {ui.exportSettings}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <Upload className="size-3" />
              {ui.import}
            </button>
            <button
              type="button"
              onClick={() => {
                clearPersistedToolState();
                toast.success(ui.savedToolDataCleared);
              }}
              className="flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <Eraser className="size-3" />
              {ui.clearSavedData}
            </button>
            <InstallAppButton label={ui.installApp} className="flex items-center gap-1 text-emerald-700 transition-colors hover:text-foreground dark:text-emerald-400" />
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => handleImportSettings(e.target.files?.[0])}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 pb-2 border-t border-border/40 text-[10.5px] text-muted-foreground">
            <Link
              href="/about"
              onClick={handleLegalNavClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-2"
            >
              {ui.about}
            </Link>
            <span className="text-border/60">•</span>
            <Link
              href="/changelog"
              onClick={handleLegalNavClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-2"
            >
              Changelog
            </Link>
            <span className="text-border/60">•</span>
            <Link
              href="/shortcuts"
              onClick={handleLegalNavClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-2"
            >
              {ui.shortcuts}
            </Link>
            <span className="text-border/60">•</span>
            <Link
              href="/privacy-policy"
              onClick={handleLegalNavClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-2"
            >
              {ui.privacy}
            </Link>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
