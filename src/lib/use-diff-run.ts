"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { calculateDiff, type DiffOptions, type DiffResult } from "./diff-utils";
import type { DiffRequest } from "./workers/diff-run.worker";

/** Up to this many lines (both texts together) the diff is computed right away: it takes well under 100 ms. */
export const SYNC_DIFF_MAX_LINES = 600;
const DEBOUNCE_MS = 150;

const lineCount = (text: string) => (text ? text.split("\n").length : 0);

/**
 * The line diff is quadratic: 2,000 lines take about 1.5 s and 10,000 take far longer. Big inputs are diffed in a
 * worker, and a newer edit cancels the one still running, so the text boxes never freeze.
 */
export function useDiffRun(original: string, modified: string, options: DiffOptions): { result: DiffResult; computing: boolean } {
  const small = lineCount(original) + lineCount(modified) <= SYNC_DIFF_MAX_LINES;
  const sync = useMemo(() => (small ? calculateDiff(original, modified, options) : null), [small, original, modified, options]);

  const empty = useMemo(() => calculateDiff("", "", options), [options]);
  const [done, setDone] = useState<{ original: string; modified: string; options: DiffOptions; result: DiffResult } | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    if (small) return;
    const id = ++counter.current;
    const timer = setTimeout(() => {
      workerRef.current?.terminate(); // a newer edit replaces the diff that is still running
      const worker = new Worker(new URL("./workers/diff-run.worker.ts", import.meta.url));
      workerRef.current = worker;
      worker.onmessage = (event: MessageEvent<{ id: number; result: DiffResult }>) => {
        if (event.data.id !== counter.current) return;
        setDone({ original, modified, options, result: event.data.result });
      };
      worker.postMessage({ id, original, modified, options } satisfies DiffRequest);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [small, original, modified, options]);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    []
  );

  if (sync) return { result: sync, computing: false };
  const fresh = !!done && done.original === original && done.modified === modified && done.options === options;
  return { result: done?.result ?? empty, computing: !fresh };
}
