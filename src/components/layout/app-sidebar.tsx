"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Mail, Search, Sparkles } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { toolCategories, toolsRegistry } from "@/lib/tools-registry";
import { useCommandPalette } from "@/components/command-palette";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

import { BrandLogo } from "@/components/layout/brand-logo";

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpen: setCommandOpen } = useCommandPalette();
  const { dict, language } = useLanguage();
  const { setOpen: setSidebarOpen, setOpenMobile } = useSidebar();
  const prevPathnameRef = useRef<string | null>(null);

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

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <BrandLogo size={28} withGlow />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-[15px] tracking-tight text-foreground">
                  Dev<span className="text-gradient-brand">Forge</span>
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  v1.1.0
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
            ⌘K
          </kbd>
        </button>
      </SidebarHeader>
      <SidebarContent>
        {toolCategories.map((category) => {
          const tools = toolsRegistry.filter((t) => t.category === category);
          if (tools.length === 0) return null;

          return (
            <SidebarGroup key={category}>
              <SidebarGroupLabel>{dict.categories[category]}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {tools.map((tool) => {
                    const isActive = pathname === tool.href;
                    const title = dict.tools[tool.id].title;
                    return (
                      <SidebarMenuItem key={tool.id}>
                        <SidebarMenuButton
                          isActive={isActive}
                          tooltip={title}
                          render={<Link href={tool.href} />}
                          className={cn(
                            "border-l-2 border-transparent pr-8 transition-colors",
                            isActive &&
                              "border-primary bg-gradient-to-r from-primary/10 to-transparent font-medium",
                          )}
                        >
                          <tool.icon className="size-4 shrink-0" />
                          <span className="truncate" title={title}>
                            {title}
                          </span>
                        </SidebarMenuButton>
                        {tool.isNew ? (
                          <SidebarMenuBadge>
                            <Badge className="h-4 rounded-sm border-transparent bg-emerald-500/15 px-1 text-[10px] font-semibold text-emerald-700 leading-none dark:bg-emerald-500/25 dark:text-emerald-300">
                              {dict.common.new}
                            </Badge>
                          </SidebarMenuBadge>
                        ) : tool.shortcut ? (
                          <SidebarMenuBadge className="font-mono text-[10px] text-muted-foreground/80">
                            ⌘{tool.shortcut}
                          </SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    );
                  })}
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
            <a
              href="mailto:leninh2004@gmail.com"
              className="flex items-center gap-1.5 transition-colors hover:text-foreground truncate"
              title="Liên hệ: leninh2004@gmail.com"
            >
              <Mail className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">leninh2004@gmail.com</span>
            </a>
            <span className="font-mono text-[10px] shrink-0">v1.1.0</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 pb-2 border-t border-border/40 text-[10.5px] text-muted-foreground/80">
            <Link
              href="/about"
              onClick={handleLegalNavClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-2"
            >
              {language === "vi" ? "Giới thiệu" : "About"}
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
              {language === "vi" ? "Phím tắt" : "Shortcuts"}
            </Link>
            <span className="text-border/60">•</span>
            <Link
              href="/privacy-policy"
              onClick={handleLegalNavClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-2"
            >
              {language === "vi" ? "Bảo mật" : "Privacy"}
            </Link>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
