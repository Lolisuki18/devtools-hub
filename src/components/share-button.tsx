"use client";

import { STRINGS } from "./share-button.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useEffect,useRef,useState } from "react";
import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { InputHistoryMenu } from "@/components/shared/input-history-menu";
import { readPersisted, writePersisted } from "@/lib/persist-state";
import { consumeHandoff } from "@/lib/tool-handoff";
import { useCopy } from "@/lib/use-copy";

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

// Decoded state is capped: a few KB of deflate can expand to gigabytes, and a share link is untrusted input.
const MAX_DECODED_BYTES = 2_000_000;

async function transform(bytes: Uint8Array, stream: CompressionStream | DecompressionStream, maxBytes = Infinity): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  // Errors surface on the readable side; swallow the writer's copy so they are not unhandled rejections.
  writer.write(bytes as BufferSource).catch(() => {});
  writer.close().catch(() => {});
  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new RangeError("Decoded share state is too large");
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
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
      bytes = await transform(base64UrlToBytes(compressed), new DecompressionStream("deflate-raw"), MAX_DECODED_BYTES);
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
  /** Receives text sent from another tool ("Open in…"). It runs after the remembered state is restored, so it wins. */
  onHandoff?: (text: string) => void;
}

/** Copies a link whose #hash carries the (compressed) tool state — client-side only, nothing is uploaded. */
export function ShareButton<T>({ value, apply, persistKey, onHandoff }: ShareButtonProps<T>) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const applyRef = useRef(apply);
  const restoredRef = useRef(false);
  const handoffRef = useRef(onHandoff);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    applyRef.current = apply;
    handoffRef.current = onHandoff;
  });

  useEffect(() => {
    let cancelled = false;
    // Async, so restoring state is never a synchronous setState inside the effect body.
    // A share link in the URL always wins over locally remembered state.
    // The zod schemas are loaded on demand so they stay out of every page's initial bundle.
    Promise.all([decodeShareState<T>(window.location.hash), import("@/lib/share-schemas")]).then(([shared, { validateShareState }]) => {
      if (cancelled) return;
      const restored = validateShareState<T>(persistKey, shared ?? readPersisted<unknown>(persistKey));
      if (restored !== undefined) applyRef.current(restored);
      const handed = handoffRef.current ? consumeHandoff(persistKey) : null;
      if (handed !== null) handoffRef.current?.(handed);
      restoredRef.current = true;
      setReady(true);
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

  // A big drop in what the tool holds (Clear, or select-all + delete) offers an Undo for a few seconds; typing again dismisses it.
  const previousRef = useRef<{ value: T; size: number } | null>(null);
  const undoToastRef = useRef<string | number | null>(null);
  useEffect(() => {
    if (!ready) return;
    const size = JSON.stringify(value)?.length ?? 0;
    const previous = previousRef.current;
    previousRef.current = { value, size };
    if (undoToastRef.current !== null) {
      toast.dismiss(undoToastRef.current);
      undoToastRef.current = null;
    }
    if (!previous || previous.size < 40 || size > previous.size * 0.25) return;
    const before = previous.value;
    undoToastRef.current = toast(ui.cleared, {
      duration: 8000,
      action: { label: ui.undo, onClick: () => applyRef.current(before) },
    });
  }, [value, ready, ui.cleared, ui.undo]);

  async function handleShare() {
    const hash = await encodeShareState(value);
    if (hash.length > MAX_ENCODED_LENGTH) {
      toast.error(ui.contentIsTooLargeTo);
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    await copy(url, undefined, ui.shareLinkCopied);
  }

  // An entry from the history is checked against the tool's schema like any other incoming state.
  async function restoreFromHistory(entry: unknown) {
    const { validateShareState } = await import("@/lib/share-schemas");
    const valid = validateShareState<T>(persistKey, entry);
    if (valid !== undefined) applyRef.current(valid);
  }

  return (
    <>
      <InputHistoryMenu persistKey={persistKey} value={value} ready={ready} restore={restoreFromHistory} />
      <Button
        variant="ghost"
        size="sm"
        onClick={handleShare}
        className="gap-1.5 text-muted-foreground hover:text-foreground"
      >
        <Link2 className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{ui.share}</span>
      </Button>
    </>
  );
}
