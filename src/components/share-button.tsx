"use client";

import { useEffect, useRef } from "react";
import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

const HASH_KEY = "s";
const MAX_ENCODED_LENGTH = 6000;

function encodeState(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeState<T>(encoded: string): T | undefined {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return undefined;
  }
}

interface ShareButtonProps<T> {
  /** JSON-serializable tool state to put in the link. */
  value: T;
  /** Restores a state decoded from the URL hash on first load. */
  apply: (value: T) => void;
}

/** Copies a link whose #hash carries the tool state (client-side only, nothing is uploaded). */
export function ShareButton<T>({ value, apply }: ShareButtonProps<T>) {
  const { language } = useLanguage();
  const applyRef = useRef(apply);

  useEffect(() => {
    applyRef.current = apply;
  });

  useEffect(() => {
    const encoded = new URLSearchParams(window.location.hash.slice(1)).get(HASH_KEY);
    if (!encoded) return;
    const restored = decodeState<T>(encoded);
    if (restored === undefined) return;
    // Deferred so restoring state is not a synchronous setState inside the effect body.
    const id = setTimeout(() => applyRef.current(restored), 0);
    return () => clearTimeout(id);
  }, []);

  async function handleShare() {
    const encoded = encodeState(value);
    if (encoded.length > MAX_ENCODED_LENGTH) {
      toast.error(language === "vi" ? "Dữ liệu quá lớn để chia sẻ qua liên kết" : "Content is too large to share as a link");
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}#${HASH_KEY}=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(language === "vi" ? "Đã sao chép liên kết chia sẻ" : "Share link copied");
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép liên kết" : "Failed to copy link");
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleShare}
      className="gap-1.5 text-muted-foreground hover:text-foreground"
    >
      <Link2 className="size-3.5" />
      <span className="hidden sm:inline">{language === "vi" ? "Chia sẻ" : "Share"}</span>
    </Button>
  );
}
