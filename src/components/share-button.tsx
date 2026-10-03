"use client";

import { useEffect, useRef } from "react";
import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { validateShareState } from "@/lib/share-schemas";

// "z" = deflate-compressed state, "s" = legacy uncompressed state (still decoded for old links).
const COMPRESSED_KEY = "z";
const PLAIN_KEY = "s";
const MAX_ENCODED_LENGTH = 16000;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function transform(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  void writer.write(bytes as BufferSource);
  void writer.close();
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}

const supportsCompression = () => typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";

/** Returns the hash fragment (without "#") carrying `value`. */
export async function encodeShareState(value: unknown): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(value));
  if (supportsCompression()) {
    const compressed = await transform(raw, new CompressionStream("deflate-raw"));
    return `${COMPRESSED_KEY}=${bytesToBase64Url(compressed)}`;
  }
  return `${PLAIN_KEY}=${bytesToBase64Url(raw)}`;
}

export async function decodeShareState<T>(hash: string): Promise<T | undefined> {
  try {
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const compressed = params.get(COMPRESSED_KEY);
    const plain = params.get(PLAIN_KEY);
    let bytes: Uint8Array;
    if (compressed) {
      if (!supportsCompression()) return undefined;
      bytes = await transform(base64UrlToBytes(compressed), new DecompressionStream("deflate-raw"));
    } else if (plain) {
      bytes = base64UrlToBytes(plain);
    } else {
      return undefined;
    }
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return undefined;
  }
}

interface ShareButtonProps<T> {
  /** JSON-serializable tool state to put in the link. */
  value: T;
  /** Restores a state decoded from the URL hash (or from local storage) on first load. */
  apply: (value: T) => void;
  /**
   * Stable key for this tool. State is remembered in localStorage under it, and incoming state (share link or
   * storage) is validated against SHARE_SCHEMAS[persistKey] before `apply` ever sees it.
   */
  persistKey: string;
}

export const PERSIST_PREFIX = "devtools-hub-state:";
const MAX_PERSISTED_CHARS = 200_000;

function readPersisted<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(PERSIST_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

function writePersisted(key: string, value: unknown) {
  try {
    const raw = JSON.stringify(value);
    if (raw.length <= MAX_PERSISTED_CHARS) localStorage.setItem(PERSIST_PREFIX + key, raw);
  } catch {
    // storage unavailable or full — persistence is best-effort
  }
}

/** Removes every remembered tool state from this browser. */
export function clearPersistedToolState() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PERSIST_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

/** Copies a link whose #hash carries the (compressed) tool state — client-side only, nothing is uploaded. */
export function ShareButton<T>({ value, apply, persistKey }: ShareButtonProps<T>) {
  const { language } = useLanguage();
  const applyRef = useRef(apply);
  const restoredRef = useRef(false);

  useEffect(() => {
    applyRef.current = apply;
  });

  useEffect(() => {
    let cancelled = false;
    // Async, so restoring state is never a synchronous setState inside the effect body.
    // A share link in the URL always wins over locally remembered state.
    decodeShareState<T>(window.location.hash).then((shared) => {
      if (cancelled) return;
      const restored = validateShareState<T>(persistKey, shared ?? readPersisted<unknown>(persistKey));
      if (restored !== undefined) applyRef.current(restored);
      restoredRef.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, [persistKey]);

  useEffect(() => {
    const id = setTimeout(() => {
      if (restoredRef.current) writePersisted(persistKey, value);
    }, 500);
    return () => clearTimeout(id);
  }, [persistKey, value]);

  async function handleShare() {
    const hash = await encodeShareState(value);
    if (hash.length > MAX_ENCODED_LENGTH) {
      toast.error(language === "vi" ? "Dữ liệu quá lớn để chia sẻ qua liên kết" : "Content is too large to share as a link");
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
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
