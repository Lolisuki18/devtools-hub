"use client";

import { STRINGS } from "./site-header.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { ModKey } from "@/components/shared/mod-key";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { toolsRegistry } from "@/lib/tools-registry";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { useCommandPalette } from "@/components/command-palette";
import { useLanguage } from "@/components/language-provider";

const INFO_PAGES: Record<string, { vi: string; en: string }> = {
  "/about":          { vi: "Giới thiệu",       en: "About" },
  "/privacy-policy": { vi: "Chính sách bảo mật", en: "Privacy Policy" },
  "/terms":          { vi: "Điều khoản dịch vụ", en: "Terms of Service" },
  "/verify-privacy": { vi: "Kiểm chứng quyền riêng tư", en: "Verify privacy" },
  "/changelog":      { vi: "Lịch sử cập nhật",  en: "Changelog" },
  "/shortcuts":      { vi: "Phím tắt",           en: "Shortcuts" },
};

export function SiteHeader() {
  const ui = useToolStrings(STRINGS);
  const pathname = usePathname();
  const { setOpen } = useCommandPalette();
  const { dict, language } = useLanguage();
  const activeTool = toolsRegistry.find((tool) => tool.href === pathname);

  const infoPage = INFO_PAGES[pathname];
  const infoTitle = infoPage ? (language === "vi" ? infoPage.vi : infoPage.en) : null;

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 sm:px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-5" />

      {/* Breadcrumb — truncates on small screens */}
      <nav className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm">
        {infoTitle ? (
          <>
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300 transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              <span className="sr-only sm:not-sr-only">
                {ui.home}
              </span>
            </Link>
            <span className="shrink-0 text-muted-foreground/50">/</span>
            <span className="truncate font-semibold text-foreground text-xs sm:text-sm">
              {infoTitle}
            </span>
          </>
        ) : (
          <>
            <Link
              href="/"
              className="shrink-0 text-muted-foreground transition-colors hover:text-foreground text-xs sm:text-sm"
            >
              {dict.common.dashboard}
            </Link>
            {activeTool && (
              <>
                <span className="shrink-0 text-muted-foreground">/</span>
                <span className="truncate font-semibold text-xs sm:text-sm">
                  {dict.tools[activeTool.id].title}
                </span>
              </>
            )}
          </>
        )}
      </nav>

      {/* Search — full pill on sm+, icon-only on mobile */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Search tools"
        className="ml-auto flex shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 transition-colors hover:border-primary/40 hover:text-foreground
          h-8 w-8
          sm:h-auto sm:w-auto sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-sm sm:text-muted-foreground"
      >
        <Search className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{dict.common.search}</span>
        <kbd className="hidden sm:inline-flex rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
          <ModKey />K
        </kbd>
      </button>

      <LanguageToggle />
      <ThemeToggle />
    </header>
  );
}
