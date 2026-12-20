"use client";

import { useState } from "react";
import { Copy, Download, Eye, EyeOff, KeyRound, ShieldAlert, type LucideIcon } from "lucide-react";

import { STRINGS } from "./rsa-ecdsa-key-generator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { ToolLayout } from "@/components/layout/tool-layout";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/use-copy";
import {
  KEY_ALGORITHMS,
  type GeneratedKeyPair,
  type KeyAlgorithm,
  describeAlgorithm,
  generateKeyPair,
} from "@/lib/rsa-ecdsa-key-generator-utils";

interface RsaEcdsaKeyGeneratorProps {
  icon: LucideIcon;
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function KeyBlock({ title, value, filename, secret, ui }: { title: string; value: string; filename?: string; secret?: boolean; ui: { copy: string; download: string; reveal: string; hide: string } }) {
  const { copy } = useCopy();
  const [shown, setShown] = useState(!secret);
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-foreground">{title}</h3>
        <div className="flex gap-1">
          {secret && (
            <Button variant="ghost" size="sm" onClick={() => setShown((s) => !s)} className="h-7 gap-1.5 px-2 text-xs">
              {shown ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              {shown ? ui.hide : ui.reveal}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => copy(value)} className="h-7 gap-1.5 px-2 text-xs" aria-label={`${ui.copy} ${title}`}>
            <Copy className="size-3.5" />
            {ui.copy}
          </Button>
          {filename && (
            <Button variant="ghost" size="sm" onClick={() => download(filename, value)} className="h-7 gap-1.5 px-2 text-xs" aria-label={`${ui.download} ${title}`}>
              <Download className="size-3.5" />
              {ui.download}
            </Button>
          )}
        </div>
      </div>
      <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-[11px] leading-relaxed">
        {shown ? value : "•".repeat(48)}
      </pre>
    </section>
  );
}

export function RsaEcdsaKeyGenerator({ icon }: RsaEcdsaKeyGeneratorProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();

  // Deliberately no ShareButton and no persistence: a private key must never end up in a link or in storage.
  const [algorithm, setAlgorithm] = useState<KeyAlgorithm>("P-256");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pair, setPair] = useState<GeneratedKeyPair | null>(null);

  const generate = async () => {
    setBusy(true);
    setError(null);
    try {
      setPair(await generateKeyPair(algorithm, comment));
    } catch (e) {
      setPair(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const blockUi = { copy: ui.copy, download: ui.download, reveal: ui.revealPrivate, hide: ui.hidePrivate };
  const slug = pair ? pair.algorithm.toLowerCase() : "";

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <Button data-primary-action size="sm" onClick={generate} disabled={busy} className="gap-1.5">
          <KeyRound className="size-3.5" />
          {busy ? ui.generating : ui.generate}
        </Button>
      }
      statusBar={pair ? <span className="font-mono">{describeAlgorithm(pair.algorithm)}</span> : undefined}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">{ui.algorithm}</span>
            <SegmentedControl
              value={algorithm}
              onChange={setAlgorithm}
              options={KEY_ALGORITHMS.map((a) => ({ value: a, label: a }))}
              label={ui.algorithm}
              role="radiogroup"
              mono
            />
            {algorithm === "RSA-4096" && <p className="text-[11px] text-muted-foreground">{ui.slowRsa}</p>}
          </div>
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
            {ui.comment}
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={ui.commentPlaceholder}
              className="rounded-lg border border-input bg-background px-3 py-1.5 font-mono text-xs font-normal text-foreground outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>
          <p role="note" className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
            {ui.privateWarning}
          </p>
          <p className="text-[11px] text-muted-foreground">{ui.note}</p>
        </div>

        <div className="flex min-w-0 flex-col gap-4" aria-live="polite">
          {error && <p role="alert" className="text-xs text-red-500">{fmt(ui.error, { message: localizeError(error, language) })}</p>}
          {!pair && !error && <p className="text-xs text-muted-foreground">{ui.empty}</p>}
          {pair && (
            <>
              <KeyBlock title={ui.publicKey} value={pair.publicPem} filename={`${slug}-public.pem`} ui={blockUi} />
              <KeyBlock title={ui.privateKey} value={pair.privatePem} filename={`${slug}-private.pem`} secret ui={blockUi} />
              <KeyBlock title={ui.sshKey} value={pair.sshPublicKey} filename={`${slug}.pub`} ui={blockUi} />
              <section className="flex flex-col gap-1">
                <h3 className="text-xs font-semibold text-foreground">{ui.fingerprint}</h3>
                <code className="break-all rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-[11px]">{pair.sshFingerprint}</code>
              </section>
              <KeyBlock title={ui.publicJwk} value={JSON.stringify(pair.publicJwk, null, 2)} ui={blockUi} />
              <KeyBlock title={ui.privateJwk} value={JSON.stringify(pair.privateJwk, null, 2)} secret ui={blockUi} />
            </>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
