"use client";

import { usePathname } from "next/navigation";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { toolsRegistry } from "@/lib/tools-registry";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const activeTool = toolsRegistry.find((tool) => tool.href === pathname);
  const title = activeTool?.title ?? "Dashboard";

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-5" />
      <h1 className="flex-1 truncate text-sm font-medium">{title}</h1>
      <ThemeToggle />
    </header>
  );
}
