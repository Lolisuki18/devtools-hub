"use client";

import { STRINGS } from "./site-footer.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ShieldCheck } from "lucide-react";
import { TelegramLink, TelegramQrButton } from "@/components/shared/telegram-contact";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface SiteFooterProps {
  className?: string;
}

export function SiteFooter({ className }: SiteFooterProps) {
  const ui = useToolStrings(STRINGS);
  const { setOpen, setOpenMobile } = useSidebar();

  const handleLegalClick = () => {
    setOpen(false);
    setOpenMobile(false);
  };

  return (
    <footer
      className={cn(
        "mt-12 w-full border-t border-border/60 pt-8 pb-10 text-xs",
        className,
      )}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          {/* Brand & Mission */}
          <div className="flex flex-col gap-1.5">
            <Link
              href="/"
              className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
            >
              <BrandLogo size={24} withGlow={false} />
              <span className="font-bold text-base tracking-tight text-foreground">
                Verd<span className="text-gradient-brand">bench</span>
              </span>
            </Link>
            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
              {ui.text100ClientSideDeveloperUtilities}
            </p>
          </div>

          {/* Legal & Informational Links */}
          <nav
            aria-label="Legal & Informational"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground"
          >
            <Link
              href="/about"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {ui.about}
            </Link>
            <Link
              href="/changelog"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              Changelog
            </Link>
            <Link
              href="/shortcuts"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {ui.shortcuts}
            </Link>
            <Link
              href="/privacy-policy"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {ui.privacyPolicy}
            </Link>
            <Link
              href="/verify-privacy"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {ui.verifyPrivacy}
            </Link>
            <Link
              href="/terms"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {ui.termsOfService}
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <TelegramLink className="hover:text-foreground transition-colors text-emerald-700 dark:text-emerald-400 font-medium" iconClassName="size-3" title={ui.contactDeveloper} />
              <TelegramQrButton iconOnly className="size-6" />
            </span>
          </nav>
        </div>

        {/* Bottom copyright & AdSense disclosure notice */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-4 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} Verdbench. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>
              {ui.yourInputDataNeverLeaves}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
