"use client";

import { useRef, type TextareaHTMLAttributes } from "react";
import { FolderOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { defineToolStrings, useToolStrings } from "@/lib/i18n/tool-strings";
import { useTextFileDrop, useTextFileLoader } from "@/lib/use-file-drop";

const STRINGS = defineToolStrings({ open: "Mở tệp" }, { open: "Open file" });

type FileTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  value: string;
  /** Called with what the user typed, and with the text of a file dropped on the field. */
  onValue: (text: string) => void;
};

/** A plain textarea that also takes a dropped text file. Use it where a screen has several fields, one hook each. */
export function FileTextarea({ onValue, ...props }: FileTextareaProps) {
  const drop = useTextFileDrop((text) => onValue(text));
  return <textarea {...props} {...drop} onChange={(e) => onValue(e.target.value)} />;
}

interface FileLoadButtonProps {
  onText: (text: string) => void;
  /** Says which field the file goes to, for screen readers: "Open file: staging". */
  target: string;
}

/** A small button that opens a file picker and reads the chosen text file locally (it is never uploaded). */
export function FileLoadButton({ onText, target }: FileLoadButtonProps) {
  const ui = useToolStrings(STRINGS);
  const input = useRef<HTMLInputElement>(null);
  const load = useTextFileLoader((text) => onText(text));
  return (
    <>
      <input
        ref={input}
        type="file"
        tabIndex={-1}
        aria-hidden
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // the same file can be chosen again
          if (file) void load(file);
        }}
      />
      <Button variant="ghost" size="xs" onClick={() => input.current?.click()} aria-label={`${ui.open}: ${target}`} className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <FolderOpen className="size-3.5" />
        <span className="hidden sm:inline">{ui.open}</span>
      </Button>
    </>
  );
}
