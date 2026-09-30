"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Search, Sparkles } from "lucide-react";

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
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { toolCategories, toolsRegistry } from "@/lib/tools-registry";
import { useCommandPalette } from "@/components/command-palette";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpen } = useCommandPalette();
  const { dict } = useLanguage();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <div
                className="flex size-7 items-center justify-center rounded-md text-primary-foreground glow-primary"
                style={{ backgroundImage: "var(--gradient-brand)" }}
              >
                <Sparkles className="size-4" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-gradient-brand font-semibold">
                  devtools-hub
                </span>
                <span className="text-xs text-muted-foreground">v0.1.0</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <button
          onClick={() => setOpen(true)}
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
                              "border-primary bg-gradient-to-r from-primary/10 to-transparent font-medium"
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
                        ) : (
                          <SidebarMenuBadge className="font-mono text-[10px] text-muted-foreground/80">
                            ⌘{tool.shortcut}
                          </SidebarMenuBadge>
                        )}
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
        <div className="flex items-center justify-between px-1 group-data-[collapsible=icon]:hidden">
          <a
            href="https://github.com/Lolisuki18/devtools-hub"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ExternalLink className="size-3.5" />
            {dict.common.github}
          </a>
          <span className="text-xs text-muted-foreground">v0.1.0</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
