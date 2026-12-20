"use client";

import { useEffect, useRef, useState } from "react";

import { executeRegex, executeSubstitution, type RegexParseResult } from "./regex-utils";
import type { RegexRequest } from "./workers/regex-run.worker";

export interface RegexRun {
  parse: Omit<RegexParseResult, "regex">;
  substitution: { success: boolean; result: string; error?: string };
}

export type RegexRunStatus = "running" | "done" | "timeout";

const DEBOUNCE_MS = 120;
/** A match that takes longer than this is almost certainly catastrophic backtracking (ReDoS). */
export const REGEX_TIMEOUT_MS = 1500;

interface Inputs {
  pattern: string;
  flags: string;
  text: string;
  replacement: string;
}

const same = (a: Inputs, b: Inputs) => a.pattern === b.pattern && a.flags === b.flags && a.text === b.text && a.replacement === b.replacement;

/**
 * Runs the regex off the main thread. A pattern like (a+)+$ on a long line can take minutes; here it can only stall the
 * worker, which is terminated after REGEX_TIMEOUT_MS, so the page and the text box stay responsive.
 * The previous result stays on screen while a new one is computed.
 */
export function useRegexRun(pattern: string, flags: string, text: string, replacement: string): { run: RegexRun | null; status: RegexRunStatus } {
  const [done, setDone] = useState<{ inputs: Inputs; run: RegexRun } | null>(null);
  const [timedOut, setTimedOut] = useState<Inputs | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    const inputs: Inputs = { pattern, flags, text, replacement };
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    const id = ++counter.current;

    const timer = setTimeout(() => {
      if (typeof Worker === "undefined") {
        const { regex, ...parse } = executeRegex(pattern, flags, text);
        void regex;
        setDone({ inputs, run: { parse, substitution: executeSubstitution(pattern, flags, text, replacement) } });
        return;
      }
      if (!workerRef.current) {
        const worker = new Worker(new URL("./workers/regex-run.worker.ts", import.meta.url));
        workerRef.current = worker;
      }
      const worker = workerRef.current;
      worker.onmessage = (event: MessageEvent<{ id: number; run: RegexRun }>) => {
        if (event.data.id !== counter.current) return; // an older request finished late
        clearTimeout(watchdog);
        setDone({ inputs, run: event.data.run });
      };
      watchdog = setTimeout(() => {
        worker.terminate();
        if (workerRef.current === worker) workerRef.current = null;
        setTimedOut(inputs);
      }, REGEX_TIMEOUT_MS);
      worker.postMessage({ id, pattern, flags, text, replacement } satisfies RegexRequest);
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      clearTimeout(watchdog);
    };
  }, [pattern, flags, text, replacement]);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    []
  );

  const current: Inputs = { pattern, flags, text, replacement };
  let status: RegexRunStatus = "running";
  if (done && same(done.inputs, current)) status = "done";
  else if (timedOut && same(timedOut, current)) status = "timeout";
  return { run: done?.run ?? null, status };
}
