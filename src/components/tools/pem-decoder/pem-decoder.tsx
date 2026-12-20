"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Eraser, FileKey, Sparkles, ShieldAlert, type LucideIcon } from "lucide-react";

import { STRINGS } from "./pem-decoder.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
import { cn } from "@/lib/utils";
import { certificateToPem, looksLikePkcs12, parsePkcs12, type Pkcs12Result } from "@/lib/pkcs12-utils";
import {
  analyzeChain,
  certificateStatus,
  daysBetween,
  decodeBlocks,
  fingerprint,
  PemError,
  type CertificateInfo,
  type CsrInfo,
  type PublicKeyInfo,
  type DecodedBlock,
  EXAMPLE_CERT_PEM,
} from "@/lib/pem-decoder-utils";

interface PemDecoderProps {
  icon: LucideIcon;
}

type Strings = Record<keyof typeof STRINGS.vi, string>;

function Field({ label, children, onCopy, copyLabel }: { label: string; children: React.ReactNode; onCopy?: () => void; copyLabel?: string }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-3">
      <dt className="text-[11px] font-medium text-muted-foreground sm:pt-0.5">{label}</dt>
      <dd className="flex min-w-0 items-start gap-1.5 break-all font-mono text-xs">
        <span className="min-w-0 flex-1">{children}</span>
        {onCopy && (
          <Button variant="ghost" size="icon-sm" className="-my-1 size-6 shrink-0" aria-label={copyLabel} onClick={onCopy}>
            <Copy className="size-3" />
          </Button>
        )}
      </dd>
    </div>
  );
}

function Fingerprints({ der, ui }: { der: Uint8Array; ui: Strings }) {
  const { copy } = useCopy();
  const [prints, setPrints] = useState<{ sha256: string; sha1: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fingerprint(der, "SHA-256"), fingerprint(der, "SHA-1")])
      .then(([sha256, sha1]) => {
        if (!cancelled) setPrints({ sha256, sha1 });
      })
      .catch(() => {
        if (!cancelled) setPrints(null);
      });
    return () => {
      cancelled = true;
    };
  }, [der]);

  if (!prints) return null;
  return (
    <>
      <Field label="SHA-256" onCopy={() => copy(prints.sha256)} copyLabel={`${ui.copy} SHA-256`}>
        {prints.sha256}
      </Field>
      <Field label="SHA-1" onCopy={() => copy(prints.sha1)} copyLabel={`${ui.copy} SHA-1`}>
        {prints.sha1}
      </Field>
    </>
  );
}

function CertificateCard({ cert, index, ui, now }: { cert: CertificateInfo; index: number; ui: Strings; now: Date }) {
  const { copy } = useCopy();
  const status = certificateStatus(cert, now);
  const statusLabel = status === "valid" ? ui.statusValid : status === "expired" ? ui.statusExpired : ui.statusNotYetValid;
  const days =
    status === "valid"
      ? fmt(ui.daysLeft, { count: String(daysBetween(now, new Date(cert.notAfter))) })
      : status === "expired"
        ? fmt(ui.daysAgo, { count: String(daysBetween(new Date(cert.notAfter), now)) })
        : "";
  const bc = cert.basicConstraints;

  return (
    <article className="rounded-lg border border-border/80 bg-muted/20 p-3">
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-foreground">{fmt(ui.certificate, { n: String(index) })}</h3>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-medium",
            status === "valid" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-red-500/15 text-red-700 dark:text-red-400"
          )}
        >
          {statusLabel}
          {days && ` · ${days}`}
        </span>
        {cert.selfSigned && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300">{ui.selfSigned}</span>}
      </header>
      <dl className="flex flex-col gap-2">
        <Field label={ui.subject} onCopy={() => copy(cert.subject)} copyLabel={`${ui.copy} ${ui.subject}`}>
          {cert.subject}
        </Field>
        <Field label={ui.issuer}>{cert.issuer}</Field>
        <Field label={ui.serial} onCopy={() => copy(cert.serialNumber)} copyLabel={`${ui.copy} ${ui.serial}`}>
          {cert.serialNumber}
        </Field>
        <Field label={ui.version}>v{cert.version}</Field>
        <Field label={ui.signature}>{cert.signatureAlgorithm}</Field>
        <Field label={ui.notBefore}>{cert.notBefore}</Field>
        <Field label={ui.notAfter}>{cert.notAfter}</Field>
        <Field label={ui.publicKey}>{[cert.publicKey.algorithm, cert.publicKey.detail].filter(Boolean).join(" · ")}</Field>
        {cert.subjectAltNames.length > 0 && (
          <Field label={ui.san}>
            <ul className="flex flex-col gap-0.5">
              {cert.subjectAltNames.map((n, i) => (
                <li key={`${n.type}-${n.value}-${i}`}>
                  <span className="mr-1.5 text-muted-foreground">{n.type}</span>
                  {n.value}
                </li>
              ))}
            </ul>
          </Field>
        )}
        {bc && (
          <Field label={ui.basicConstraints}>
            {bc.ca ? ui.isCa : ui.notCa}
            {bc.pathLength !== undefined && `, ${fmt(ui.pathLength, { n: String(bc.pathLength) })}`}
            {bc.critical && ` (${ui.critical})`}
          </Field>
        )}
        {cert.keyUsage.length > 0 && <Field label={ui.keyUsage}>{cert.keyUsage.join(", ")}</Field>}
        {cert.extendedKeyUsage.length > 0 && <Field label={ui.extendedKeyUsage}>{cert.extendedKeyUsage.join(", ")}</Field>}
        {cert.subjectKeyIdentifier && <Field label={ui.ski}>{cert.subjectKeyIdentifier}</Field>}
        {cert.authorityKeyIdentifier && <Field label={ui.aki}>{cert.authorityKeyIdentifier}</Field>}
        <Fingerprints der={cert.der} ui={ui} />
        {cert.extensions.length > 0 && (
          <Field label={ui.extensions}>
            {cert.extensions.map((e) => `${e.name}${e.critical ? ` (${ui.critical})` : ""}`).join(", ")}
          </Field>
        )}
      </dl>
    </article>
  );
}

function CsrCard({ csr, index, ui }: { csr: CsrInfo; index: number; ui: Strings }) {
  const { copy } = useCopy();
  return (
    <article className="rounded-lg border border-border/80 bg-muted/20 p-3">
      <header className="mb-3">
        <h3 className="text-sm font-semibold text-foreground">{fmt(ui.csrTitle, { n: String(index) })}</h3>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{ui.csrNote}</p>
      </header>
      <dl className="flex flex-col gap-2">
        <Field label={ui.subject} onCopy={() => copy(csr.subject)} copyLabel={`${ui.copy} ${ui.subject}`}>
          {csr.subject}
        </Field>
        <Field label={ui.signature}>{csr.signatureAlgorithm}</Field>
        <Field label={ui.publicKey}>{[csr.publicKey.algorithm, csr.publicKey.detail].filter(Boolean).join(" · ")}</Field>
        {csr.subjectAltNames.length > 0 && (
          <Field label={ui.san}>
            <ul className="flex flex-col gap-0.5">
              {csr.subjectAltNames.map((n, i) => (
                <li key={`${n.type}-${n.value}-${i}`}>
                  <span className="mr-1.5 text-muted-foreground">{n.type}</span>
                  {n.value}
                </li>
              ))}
            </ul>
          </Field>
        )}
        {csr.requestedExtensions.length > 0 && <Field label={ui.requestedExtensions}>{csr.requestedExtensions.join(", ")}</Field>}
        <Fingerprints der={csr.der} ui={ui} />
      </dl>
    </article>
  );
}

function PublicKeyCard({ info, index, ui }: { info: PublicKeyInfo; index: number; ui: Strings }) {
  return (
    <article className="rounded-lg border border-border/80 bg-muted/20 p-3">
      <header className="mb-3">
        <h3 className="text-sm font-semibold text-foreground">{fmt(ui.keyTitle, { n: String(index) })}</h3>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{ui.keyFingerprintNote}</p>
      </header>
      <dl className="flex flex-col gap-2">
        <Field label={ui.publicKey}>{[info.algorithm, info.detail].filter(Boolean).join(" · ")}</Field>
        <Fingerprints der={info.der} ui={ui} />
      </dl>
    </article>
  );
}

function BlockView({ block, index, ui, now }: { block: DecodedBlock; index: number; ui: Strings; now: Date }) {
  const { language } = useLanguage();
  if (block.certificate) return <CertificateCard cert={block.certificate} index={index} ui={ui} now={now} />;
  if (block.csr) return <CsrCard csr={block.csr} index={index} ui={ui} />;
  if (block.publicKey) return <PublicKeyCard info={block.publicKey} index={index} ui={ui} />;
  return (
    <article className="rounded-lg border border-border/80 bg-muted/20 p-3 text-xs">
      <h3 className="text-sm font-semibold text-foreground">{fmt(ui.block, { label: block.label })}</h3>
      <p className="mt-1 text-muted-foreground">{fmt(ui.bytes, { count: String(block.byteLength) })}</p>
      {block.isPrivate && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
          <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
          {ui.privateKeyWarning}
        </p>
      )}
      {block.error && <p role="alert" className="mt-2 text-red-500">{fmt(ui.parseError, { message: localizeError(block.error, language) })}</p>}
    </article>
  );
}

function ChainCheck({ certs, now, ui }: { certs: CertificateInfo[]; now: Date; ui: Record<string, string> }) {
  const report = useMemo(() => analyzeChain(certs, now), [certs, now]);
  return (
    <article className="rounded-lg border border-border/80 bg-muted/20 p-3 text-xs" aria-labelledby="pem-chain-title">
      <h3 id="pem-chain-title" className="text-sm font-semibold text-foreground">{ui.chainTitle}</h3>
      <p className="mt-1 text-muted-foreground">
        {ui.chainOrder}: {report.order.map((i) => `#${i + 1}`).join(" → ")}
      </p>
      {report.issues.length === 0 ? (
        <p className="mt-2 text-emerald-700 dark:text-emerald-400">{ui.chainOk}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1 text-amber-700 dark:text-amber-400">
          {report.issues.map((issue, i) => (
            <li key={`${issue.code}-${issue.index}-${i}`}>
              {fmt(ui[`issue_${issue.code}`], { n: String(issue.index + 1), detail: issue.detail ?? "" })}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11px] text-muted-foreground">{ui.chainNote}</p>
    </article>
  );
}

export function PemDecoder({ icon }: PemDecoderProps) {
  const { dict, language } = useLanguage();
  const ui = useToolStrings(STRINGS);

  // Private keys must never be remembered or put in a share link, so only the text of non-secret input is persisted.
  const [input, setInput] = useState("");
  const hasPrivateKey = /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(input);

  // PKCS#12: the file bytes and password live only in memory; only the public certificates are put into the input.
  const fileRef = useRef<HTMLInputElement>(null);
  const [p12, setP12] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [p12Password, setP12Password] = useState("");
  const [p12Status, setP12Status] = useState<{ kind: "ok"; result: Pkcs12Result; name: string } | { kind: "error"; message: string } | null>(null);

  async function openP12(file: { name: string; bytes: Uint8Array }, password: string) {
    try {
      const result = await parsePkcs12(file.bytes, password);
      setInput(result.certificates.map((c) => certificateToPem(c.der)).join("\n"));
      setP12Status({ kind: "ok", result, name: file.name });
    } catch (e) {
      setP12Status({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    }
  }

  async function onPickFile(file: File | undefined) {
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!looksLikePkcs12(bytes)) {
      // Not PKCS#12: treat it as a text file with PEM in it
      setP12(null);
      setP12Status(null);
      setInput(new TextDecoder().decode(bytes));
      return;
    }
    const picked = { name: file.name, bytes };
    setP12(picked);
    await openP12(picked, p12Password);
    if (fileRef.current) fileRef.current.value = "";
  }

  const outcome = useMemo(() => {
    if (!input.trim()) return { blocks: [] as DecodedBlock[], error: "" };
    try {
      return { blocks: decodeBlocks(input), error: "" };
    } catch (e) {
      return { blocks: [] as DecodedBlock[], error: e instanceof PemError ? e.message : String(e) };
    }
  }, [input]);
  // Evaluated at render time on the client only: the input is empty during SSR, so no cards render on the server.
  const now = useMemo(() => new Date(), []);
  const certChain = outcome.blocks.flatMap((b) => (b.certificate ? [b.certificate] : []));
  let certNumber = 0;

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <ShareButton onHandoff={(text) => setInput(text)}
            persistKey="pem-decoder"
            value={hasPrivateKey ? "" : input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => setInput(EXAMPLE_CERT_PEM)} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{input.length}</span>}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex min-h-[240px] flex-col gap-2">
          <label htmlFor="pem-decoder-input" className="text-xs font-semibold text-foreground">{ui.input}</label>
          <div className="flex flex-col gap-2 rounded-lg border border-border/70 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">{ui.p12Title}</span>
              <Button variant="outline" size="sm" className="h-7 gap-1.5 px-2 text-xs" onClick={() => fileRef.current?.click()}>
                <FileKey className="size-3.5" />
                {ui.p12Choose}
              </Button>
              <input ref={fileRef} type="file" accept=".p12,.pfx,.pem,.crt,.cer,.txt" className="sr-only" aria-label={ui.p12Choose} tabIndex={-1} onChange={(e) => onPickFile(e.target.files?.[0])} />
            </div>
            {p12 && (
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  autoComplete="off"
                  aria-label={ui.p12Password}
                  placeholder={ui.p12Password}
                  value={p12Password}
                  onChange={(e) => setP12Password(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && openP12(p12, p12Password)}
                  className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1 text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                />
                <Button size="sm" className="h-7 px-2 text-xs" onClick={() => openP12(p12, p12Password)}>{ui.p12Open}</Button>
              </div>
            )}
            {p12Status?.kind === "ok" && (
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400" role="status">
                <p>
                  {fmt(p12Status.result.macVerified ? ui.p12Loaded : ui.p12LoadedNoMac, {
                    file: p12Status.name,
                    certs: String(p12Status.result.certificates.length),
                    keys: String(p12Status.result.keys.length),
                  })}
                </p>
                {p12Status.result.keys.map((k, i) => (
                  <p key={i} className="text-muted-foreground">
                    {fmt(ui.p12KeyInfo, { algorithm: k.algorithm, name: k.friendlyName ? ` (${k.friendlyName})` : "" })}
                  </p>
                ))}
              </div>
            )}
            {p12Status?.kind === "error" && <p role="alert" className="text-[11px] text-red-500">{fmt(ui.p12Error, { message: localizeError(p12Status.message, language) })}</p>}
            <p className="text-[11px] text-muted-foreground">{ui.p12Hint}</p>
          </div>
          <textarea
            id="pem-decoder-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={ui.placeholder}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
        </section>
        <section className="flex min-h-[240px] flex-col gap-3" aria-live="polite">
          {!input.trim() && <p className="text-xs text-muted-foreground">{ui.emptyHint}</p>}
          {outcome.error && <p role="alert" className="text-xs text-red-500">{fmt(ui.inputError, { message: localizeError(outcome.error, language) })}</p>}
          {certChain.length > 1 && <ChainCheck certs={certChain} now={now} ui={ui as unknown as Record<string, string>} />}
          {outcome.blocks.map((block, i) => {
            if (block.certificate || block.csr || block.publicKey) certNumber++;
            return <BlockView key={`${block.label}-${i}`} block={block} index={certNumber} ui={ui} now={now} />;
          })}
        </section>
      </div>
    </ToolLayout>
  );
}
