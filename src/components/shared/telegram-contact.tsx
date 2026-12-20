"use client";

import { useEffect, useState } from "react";
import { QrCode, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { defineToolStrings, useToolStrings } from "@/lib/i18n/tool-strings";
import { CONTACT_TELEGRAM_LABEL, CONTACT_TELEGRAM_URL } from "@/lib/contact";
import { DEFAULT_QR_OPTIONS, renderQr } from "@/lib/qr-code-generator-utils";
import { cn } from "@/lib/utils";

const STRINGS = defineToolStrings(
  {
    showQr: "Hiện mã QR",
    title: "Liên hệ qua Telegram",
    hint: "Quét mã bằng ứng dụng Telegram hoặc camera điện thoại để nhắn cho nhà phát triển.",
    alt: "Mã QR mở Telegram {handle}",
    open: "Mở Telegram",
    failed: "Không tạo được mã QR. Hãy dùng liên kết bên dưới.",
  },
  {
    showQr: "Show QR code",
    title: "Contact on Telegram",
    hint: "Scan the code with the Telegram app or your phone camera to message the developer.",
    alt: "QR code that opens Telegram {handle}",
    open: "Open Telegram",
    failed: "The QR code could not be made. Use the link below.",
  }
);

/** The developer's Telegram as a link: `@handle` with a paper-plane icon. */
export function TelegramLink({ className, iconClassName, label = CONTACT_TELEGRAM_LABEL, title }: { className?: string; iconClassName?: string; label?: string; title?: string }) {
  return (
    <a href={CONTACT_TELEGRAM_URL} target="_blank" rel="noopener noreferrer" title={title} className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
      <Send className={cn("size-3.5 shrink-0", iconClassName)} />
      <span className="truncate">{label}</span>
    </a>
  );
}

/** A button that opens a dialog with the QR code of the Telegram link. The code is made in the browser, only when asked for. */
export function TelegramQrButton({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  const ui = useToolStrings(STRINGS);
  const [open, setOpen] = useState(false);
  const [png, setPng] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || png || failed) return;
    let cancelled = false;
    renderQr(CONTACT_TELEGRAM_URL, { ...DEFAULT_QR_OPTIONS, size: 512, margin: 2 }).then(
      (r) => !cancelled && setPng(r.pngDataUrl),
      () => !cancelled && setFailed(true)
    );
    return () => {
      cancelled = true;
    };
  }, [open, png, failed]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="outline" size={iconOnly ? "icon-xs" : "sm"} aria-label={ui.showQr} title={ui.showQr} className={cn(!iconOnly && "gap-1.5", className)} />}
      >
        <QrCode className="size-3.5" />
        {!iconOnly && <span>{ui.showQr}</span>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ui.title}</DialogTitle>
          <DialogDescription>{ui.hint}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-3">
          {png ? (
            // eslint-disable-next-line @next/next/no-img-element -- generated data URL
            <img src={png} alt={ui.alt.replace("{handle}", CONTACT_TELEGRAM_LABEL)} className="size-56 max-w-full rounded-lg border border-border bg-white p-1 [image-rendering:pixelated]" />
          ) : failed ? (
            <p role="alert" className="text-xs text-destructive">
              {ui.failed}
            </p>
          ) : (
            <div className="size-56 animate-pulse rounded-lg bg-muted" aria-hidden />
          )}
          <p className="font-mono text-sm font-semibold text-foreground">{CONTACT_TELEGRAM_LABEL}</p>
          <a
            href={CONTACT_TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
          >
            <Send className="size-3.5" />
            {ui.open}
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
