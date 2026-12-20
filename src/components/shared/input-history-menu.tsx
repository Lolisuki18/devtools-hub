"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { History, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/language-provider";
import { defineToolStrings, fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { addEntry, cleanEntries, historyDefaultOn, historyEnabledKey, historyKey, previewOf, type HistoryEntry } from "@/lib/input-history";
import { readPersisted, writePersisted } from "@/lib/persist-state";

const STRINGS = defineToolStrings(
  {
    label: "Lịch sử",
    heading: "Đầu vào gần đây (chỉ lưu trong trình duyệt này)",
    empty: "Chưa có mục nào. Nội dung bạn nhập được lưu sau vài giây.",
    restored: "Đã khôi phục: {when}",
    keep: "Lưu lịch sử cho công cụ này",
    clear: "Xóa lịch sử",
    cleared: "Đã xóa lịch sử",
    emptyPreview: "(không có văn bản)",
  },
  {
    label: "History",
    heading: "Recent input (stored in this browser only)",
    empty: "Nothing yet. What you type is saved after a few seconds.",
    restored: "Restored: {when}",
    keep: "Keep history for this tool",
    clear: "Clear history",
    cleared: "History cleared",
    emptyPreview: "(no text)",
  }
);

const SETTLE_MS = 2500;

function when(at: number, language: string): string {
  return new Date(at).toLocaleString(language === "vi" ? "vi-VN" : "en-GB", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
}

interface Props<T> {
  persistKey: string;
  /** The tool's current state: a snapshot is kept once it stops changing for a moment. */
  value: T;
  /** Whether the remembered state has been restored yet (so the first render is not recorded as history). */
  ready: boolean;
  /** Puts an entry back. The caller validates it against the tool's schema first. */
  restore: (value: unknown) => void;
}

/** A menu of the last few inputs of a tool, with a switch to stop recording and a button to wipe it. */
export function InputHistoryMenu<T>({ persistKey, value, ready, restore }: Props<T>) {
  const ui = useToolStrings(STRINGS);
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [enabled, setEnabled] = useState(() => historyDefaultOn(persistKey));
  const { language } = useLanguage();
  const enabledRef = useRef(enabled);

  useEffect(() => {
    // localStorage only exists in the browser, so it is read after mount.
    const on = readPersisted<boolean>(historyEnabledKey(persistKey));
    const stored = cleanEntries(readPersisted<unknown>(historyKey(persistKey)));
    const id = setTimeout(() => {
      const next = typeof on === "boolean" ? on : historyDefaultOn(persistKey);
      enabledRef.current = next;
      setEnabled(next);
      setEntries(stored);
    }, 0);
    return () => clearTimeout(id);
  }, [persistKey]);

  const record = useCallback(
    (state: unknown) => {
      if (!enabledRef.current) return;
      const current = cleanEntries(readPersisted<unknown>(historyKey(persistKey)));
      const next = addEntry(current, state, Date.now());
      writePersisted(historyKey(persistKey), next);
      setEntries(next);
    },
    [persistKey]
  );

  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => record(value), SETTLE_MS);
    return () => clearTimeout(id);
  }, [ready, value, record]);

  const toggle = (on: boolean) => {
    enabledRef.current = on;
    setEnabled(on);
    writePersisted(historyEnabledKey(persistKey), on);
  };

  const clear = () => {
    writePersisted(historyKey(persistKey), []);
    setEntries([]);
    toast.success(ui.cleared);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground" />}>
        <History className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{ui.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="text-xs text-muted-foreground">{ui.heading}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {entries.length === 0 ? (
          <p className="px-2 py-2 text-xs text-muted-foreground">{ui.empty}</p>
        ) : (
          entries.map((entry) => (
            <DropdownMenuItem
              key={entry.at}
              className="cursor-pointer flex-col items-start gap-0.5 text-xs"
              onClick={() => {
                restore(entry.value);
                toast.success(fmt(ui.restored, { when: when(entry.at, language) }));
              }}
            >
              <span className="w-full truncate font-mono">{previewOf(entry.value) || ui.emptyPreview}</span>
              <span className="text-[10px] text-muted-foreground">{when(entry.at, language)}</span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={enabled} onCheckedChange={toggle} className="text-xs">
          {ui.keep}
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem onClick={clear} disabled={entries.length === 0} className="cursor-pointer gap-2 text-xs">
          <Trash2 className="size-3.5" />
          {ui.clear}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
