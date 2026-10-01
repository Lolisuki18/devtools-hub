"use client";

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

export function SiteHeader() {
  const pathname = usePathname();
  const { setOpen } = useCommandPalette();
  const { dict, language } = useLanguage();
  const activeTool = toolsRegistry.find((tool) => tool.href === pathname);

  const isLegalPage =
    pathname === "/about" || pathname === "/privacy-policy" || pathname === "/terms";

  const legalTitle =
    pathname === "/about"
      ? (language === "vi" ? "Giới thiệu" : "About")
      : pathname === "/privacy-policy"
      ? (language === "vi" ? "Chính sách bảo mật" : "Privacy Policy")
      : pathname === "/terms"
      ? (language === "vi" ? "Điều khoản dịch vụ" : "Terms of Service")
      : null;

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-5" />

      <nav className="flex flex-1 items-center gap-1.5 truncate text-sm">
        {isLegalPage ? (
          <>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              <span>{language === "vi" ? "Về trang chủ" : "Home"}</span>
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <span className="truncate font-semibold text-foreground text-xs sm:text-sm">
              {legalTitle}
            </span>
          </>
        ) : (
          <>
            <Link
              href="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {dict.common.dashboard}
            </Link>
            {activeTool && (
              <>
                <span className="text-muted-foreground">/</span>
                <span className="truncate font-semibold">
                  {dict.tools[activeTool.id].title}
                </span>
              </>
            )}
          </>
        )}
      </nav>

      <button
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground sm:flex"
      >
        <Search className="size-3.5" />
        <span>{dict.common.search}</span>
        <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>

      <LanguageToggle />
      <ThemeToggle />
    </header>
  );
}
