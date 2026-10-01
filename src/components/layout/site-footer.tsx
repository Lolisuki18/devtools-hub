"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useLanguage } from "@/components/language-provider";
import { ExternalLink, Mail, ShieldCheck } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface SiteFooterProps {
  className?: string;
}

export function SiteFooter({ className }: SiteFooterProps) {
  const { language } = useLanguage();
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
                Dev<span className="text-gradient-brand">Forge</span>
              </span>
            </Link>
            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
              {language === "vi"
                ? "Bộ công cụ lập trình viên 100% Client-Side. Bảo mật, riêng tư và xử lý trực tiếp trên trình duyệt."
                : "100% client-side developer utilities. Private, lightning-fast, and running entirely in your browser."}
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
              {language === "vi" ? "Giới thiệu" : "About"}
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
              {language === "vi" ? "Phím tắt" : "Shortcuts"}
            </Link>
            <Link
              href="/privacy-policy"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {language === "vi" ? "Chính sách bảo mật" : "Privacy Policy"}
            </Link>
            <Link
              href="/terms"
              onClick={handleLegalClick}
              className="hover:text-foreground transition-colors hover:underline underline-offset-4"
            >
              {language === "vi" ? "Điều khoản dịch vụ" : "Terms of Service"}
            </Link>
            <a
              href="mailto:leninh2004@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors text-emerald-600 dark:text-emerald-400 font-medium"
              title="Gửi email cho nhà phát triển"
            >
              <Mail className="size-3" />
              <span>leninh2004@gmail.com</span>
            </a>
          </nav>
        </div>

        {/* Bottom copyright & AdSense disclosure notice */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-4 text-xs text-muted-foreground/80 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} DevForge. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60">
            <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              {language === "vi"
                ? "Dữ liệu nhập vào của bạn không bao giờ rời khỏi thiết bị."
                : "Your input data never leaves your local device."}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
