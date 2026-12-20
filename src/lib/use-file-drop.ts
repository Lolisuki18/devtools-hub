"use client";

import { useCallback, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { useLanguage } from "@/components/language-provider";

const MAX_BYTES = 5 * 1024 * 1024;

/** True when the first KB contains NUL bytes, i.e. the file is almost certainly binary. */
export function looksBinary(bytes: Uint8Array): boolean {
  const n = Math.min(bytes.length, 1024);
  for (let i = 0; i < n; i++) if (bytes[i] === 0) return true;
  return false;
}

/** Reads a chosen or dropped text file locally and hands its text on; refuses binary and >5 MB files with a toast. */
export function useTextFileLoader(onText: (text: string, file: File) => void) {
  const { dict } = useLanguage();
  return useCallback(
    async (file: File) => {
      if (file.size > MAX_BYTES) {
        toast.error(dict.common.fileTooLarge);
        return;
      }
      try {
        const buffer = await file.arrayBuffer();
        if (looksBinary(new Uint8Array(buffer))) {
          toast.error(dict.common.fileNotText);
          return;
        }
        onText(new TextDecoder().decode(buffer), file);
        toast.success(`${dict.common.fileLoaded}: ${file.name}`);
      } catch {
        toast.error(dict.common.fileNotText);
      }
    },
    [dict, onText]
  );
}

/**
 * Lets a text field accept a dropped text file: `<Textarea {...fileDrop} />`.
 * Reads the file locally (never uploaded), refuses binary / >5 MB files and highlights the field while dragging
 * (the shared Textarea styles `data-dragging`).
 */
export function useTextFileDrop(onText: (text: string, file: File) => void) {
  const [dragging, setDragging] = useState(false);
  const load = useTextFileLoader(onText);

  const onDragOver = useCallback((e: DragEvent) => {
    if (!Array.from(e.dataTransfer.types).includes("Files")) return;
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  const onDrop = useCallback(
    async (e: DragEvent) => {
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (!file) return;
      e.preventDefault();
      await load(file);
    },
    [load]
  );

  return { onDragOver, onDragLeave, onDrop, "data-dragging": dragging ? "true" : undefined } as const;
}
