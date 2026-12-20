"use client";

import { useEffect, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./hmac-generator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import {
  HMAC_ALGORITHMS,
  HmacInputError,
  runHmac,
  signaturesMatch,
  stripSignaturePrefix,
  type HmacAlgorithm,
  type HmacResult,
  type KeyEncoding,
  type OutputEncoding,
} from "@/lib/hmac-generator-utils";

interface HmacGeneratorProps {
  icon: LucideIcon;
}

const inputClass =
  "w-full rounded-lg border border-input bg-background p-2.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

type Computed = { status: "ok"; result: HmacResult } | { status: "error"; error: "invalidHex" | "invalidBase64" } | null;

export function HmacGenerator({ icon }: HmacGeneratorProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [message, setMessage] = useState("");
  const [key, setKey] = useState("");
  const [keyEncoding, setKeyEncoding] = useState<KeyEncoding>("text");
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>("SHA-256");
  const [output, setOutput] = useState<OutputEncoding>("hex");
  const [expected, setExpected] = useState("");
  const [computed, setComputed] = useState<{ forInput: string; value: Computed } | null>(null);

  const inputId = JSON.stringify([message, key, keyEncoding, algorithm, output]);

  useEffect(() => {
    let cancelled = false;
    runHmac({ message, key, keyEncoding, algorithm, output })
      .then((result) => !cancelled && setComputed({ forInput: inputId, value: { status: "ok", result } }))
      .catch((e) => {
        if (cancelled) return;
        const error = e instanceof HmacInputError && e.message === "invalidBase64" ? "invalidBase64" : "invalidHex";
        setComputed({ forInput: inputId, value: { status: "error", error } });
      });
    return () => {
      cancelled = true;
    };
  }, [message, key, keyEncoding, algorithm, output, inputId]);

  // Show the latest result only; while a newer one is computing the old one is not displayed as if it were current.
  const current = computed?.forInput === inputId ? computed.value : null;
  const signature = current?.status === "ok" ? current.result.signature : "";
  const expectedClean = stripSignaturePrefix(expected);
  const verified = signature && expectedClean ? signaturesMatch(signature, expectedClean, output) : null;

  const keyOptions: { value: KeyEncoding; label: string }[] = [
    { value: "text", label: ui.keyText },
    { value: "hex", label: ui.keyHex },
    { value: "base64", label: ui.keyBase64 },
  ];
  const outputOptions: { value: OutputEncoding; label: string }[] = [
    { value: "hex", label: "hex" },
    { value: "base64", label: "base64" },
    { value: "base64url", label: "base64url" },
  ];

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="hmac-generator"
            // The secret key is left out of share links and local storage on purpose.
            value={{ message, keyEncoding, algorithm, output, expected }}
            apply={(s) => {
              if (typeof s?.message === "string") setMessage(s.message);
              if (s?.keyEncoding) setKeyEncoding(s.keyEncoding as KeyEncoding);
              if (s?.algorithm) setAlgorithm(s.algorithm as HmacAlgorithm);
              if (s?.output) setOutput(s.output as OutputEncoding);
              if (typeof s?.expected === "string") setExpected(s.expected);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => { setMessage('{"event":"ping","id":42}'); setKey("test-secret"); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMessage("");
              setKey("");
              setExpected("");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={current?.status === "ok" ? <span className="font-mono">{fmt(ui.sizes, { key: current.result.keyBytes, message: current.result.messageBytes })}</span> : undefined}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <div className="flex min-h-[160px] flex-1 flex-col gap-1.5">
            <label htmlFor="hmac-message" className="text-xs font-semibold text-foreground">{ui.message}</label>
            <textarea id="hmac-message" value={message} onChange={(e) => setMessage(e.target.value)} spellCheck={false} className={`${inputClass} min-h-0 flex-1 resize-none`} />
            <p className="text-[11px] text-muted-foreground">{ui.messageHint}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="hmac-key" className="text-xs font-semibold text-foreground">{ui.key}</label>
            <input id="hmac-key" type="password" value={key} onChange={(e) => setKey(e.target.value)} spellCheck={false} autoComplete="off" className={inputClass} />
            <p className="text-[11px] text-muted-foreground">{ui.keyNote}</p>
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-live="polite">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-foreground">{ui.result}</h3>
            <Button variant="ghost" size="xs" disabled={!signature} onClick={() => copy(signature)} className="gap-1 text-muted-foreground hover:text-foreground">
              <Copy className="size-3" />
              {ui.copy}
            </Button>
          </div>
          {current?.status === "error" ? (
            <p role="alert" className="text-xs text-red-500">{current.error === "invalidBase64" ? ui.invalidBase64 : ui.invalidHex}</p>
          ) : (
            <pre className="min-h-16 whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs">{signature || (current ? "" : ui.computing)}</pre>
          )}

          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.keyEncoding}</span>
              <SegmentedControl value={keyEncoding} onChange={setKeyEncoding} options={keyOptions} label={ui.keyEncoding} role="radiogroup" />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.algorithm}</span>
              <SegmentedControl value={algorithm} onChange={setAlgorithm} options={HMAC_ALGORITHMS.map((a) => ({ value: a, label: a }))} label={ui.algorithm} role="radiogroup" mono />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.outputEncoding}</span>
              <SegmentedControl value={output} onChange={setOutput} options={outputOptions} label={ui.outputEncoding} role="radiogroup" mono />
            </div>
          </div>
          {algorithm === "SHA-1" && <p role="note" className="text-[11px] text-amber-700 dark:text-amber-400">{ui.sha1Warning}</p>}
          {!key && <p role="note" className="text-[11px] text-amber-700 dark:text-amber-400">{ui.emptyKeyWarning}</p>}
          <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
            <label htmlFor="hmac-expected" className="text-xs font-semibold text-foreground">{ui.verify}</label>
            <input id="hmac-expected" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="sha256=…" spellCheck={false} autoComplete="off" className={inputClass} />
            <p className="text-[11px] text-muted-foreground">{ui.verifyHint}</p>
            {verified !== null && (
              <p role="status" className={verified ? "text-xs font-medium text-emerald-700 dark:text-emerald-400" : "text-xs font-medium text-red-600 dark:text-red-400"}>
                {verified ? ui.matches : ui.mismatch}
              </p>
            )}
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
