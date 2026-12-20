"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeftRight, Copy, Download, Eraser, type LucideIcon } from "lucide-react";

import { STRINGS } from "./json-csv-converter.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { OpenInMenu } from "@/components/shared/open-in-menu";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { useCopy } from "@/lib/use-copy";
import { useDownload } from "@/lib/use-download";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { csvToJson, jsonToCsv, type CsvDelimiter } from "@/lib/json-csv-converter-utils";

interface JsonCsvConverterProps {
  icon: LucideIcon;
}

type Mode = "json-to-csv" | "csv-to-json";
type DelimiterChoice = CsvDelimiter | "auto";

const SAMPLE_JSON = `[
  { "id": 1, "name": "An", "city": "Hà Nội", "tags": ["admin", "dev"], "address": { "street": "1 Lê Lợi", "zip": "100000" } },
  { "id": 2, "name": "Bình, Trần", "city": "Đà Nẵng", "tags": ["dev"], "address": { "street": "2 Trần Phú", "zip": "550000" } }
]`;

const SAMPLE_CSV = `id,name,city,tags.0,tags.1,address.street,address.zip
1,An,Hà Nội,admin,dev,1 Lê Lợi,100000
2,"Bình, Trần",Đà Nẵng,dev,,2 Trần Phú,550000`;

const DELIMITER_CHAR: Record<CsvDelimiter, string> = { ",": ",", ";": ";", "\t": "Tab", "|": "|" };

export function JsonCsvConverter({ icon }: JsonCsvConverterProps) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const download = useDownload();

  const [mode, setMode] = useState<Mode>("json-to-csv");
  const [input, setInput] = useState(SAMPLE_JSON);
  const [delimiter, setDelimiter] = useState<DelimiterChoice>("auto");
  const [header, setHeader] = useState(true);
  const [flatten, setFlatten] = useState(true);
  const [typed, setTyped] = useState(true);
  const [unflatten, setUnflatten] = useState(true);
  const [indent, setIndent] = useState<2 | 4>(2);

  const toCsv = mode === "json-to-csv";
  // CSV output needs a concrete separator; "auto" only makes sense when reading CSV.
  const writeDelimiter: CsvDelimiter = delimiter === "auto" ? "," : delimiter;

  const result = useMemo(
    () =>
      toCsv
        ? jsonToCsv(input, { delimiter: writeDelimiter, flatten, header })
        : csvToJson(input, { delimiter, header, typed, unflatten, indent }),
    [toCsv, input, writeDelimiter, delimiter, flatten, header, typed, unflatten, indent]
  );
  const output = result.ok ? result.output : "";
  const detected: CsvDelimiter | undefined = !toCsv && result.ok ? (result as { delimiter?: CsvDelimiter }).delimiter : undefined;

  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setInput(next === "json-to-csv" ? SAMPLE_JSON : SAMPLE_CSV);
  }

  function handleSwap() {
    if (result.ok && output) setInput(output);
    setMode(toCsv ? "csv-to-json" : "json-to-csv");
    // The CSV we just produced uses the chosen separator, so make the reader expect it.
    if (toCsv) setDelimiter(writeDelimiter);
  }

  const fileDrop = useTextFileDrop((text) => setInput(text));

  const delimiterOptions: { value: DelimiterChoice; label: string }[] = [
    ...(toCsv ? [] : [{ value: "auto" as const, label: t.auto }]),
    { value: ",", label: t.comma },
    { value: ";", label: t.semicolon },
    { value: "\t", label: t.tab },
    { value: "|", label: t.pipe },
  ];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          {!toCsv && <OpenInMenu text={output} targets={["json-formatter", "json-to-code", "json-path-tester"]} />}
          <ShareButton
            onHandoff={(text) => {
              // Pasted JSON starts with [ or {; anything else is read as CSV.
              setMode(/^\s*[[{]/.test(text) ? "json-to-csv" : "csv-to-json");
              setInput(text);
            }}
            persistKey="json-csv-converter"
            value={{ mode, input, delimiter, header, flatten, typed, unflatten, indent }}
            apply={(s) => {
              if (s?.mode === "json-to-csv" || s?.mode === "csv-to-json") setMode(s.mode);
              if (typeof s?.input === "string") setInput(s.input);
              if (s?.delimiter === "auto" || s?.delimiter === "," || s?.delimiter === ";" || s?.delimiter === "\t" || s?.delimiter === "|") setDelimiter(s.delimiter);
              if (typeof s?.header === "boolean") setHeader(s.header);
              if (typeof s?.flatten === "boolean") setFlatten(s.flatten);
              if (typeof s?.typed === "boolean") setTyped(s.typed);
              if (typeof s?.unflatten === "boolean") setUnflatten(s.unflatten);
              if (s?.indent === 2 || s?.indent === 4) setIndent(s.indent);
            }}
          />
          <Button variant="outline" size="sm" onClick={handleSwap} className="gap-1.5">
            <ArrowLeftRight className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.swap}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">{toCsv ? "JSON → CSV" : "CSV → JSON"}</span>
          {result.ok && result.rows > 0 && <span>{fmt(t.stats, { rows: result.rows, columns: result.columns })}</span>}
          {detected && <span>{fmt(t.detected, { delimiter: DELIMITER_CHAR[detected] })}</span>}
          {!result.ok && input.trim() && <span className="font-medium text-destructive">{t.error}</span>}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4">
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-card/40 px-3 py-2">
          <SegmentedControl
            value={mode}
            onChange={changeMode}
            label={t.direction}
            options={[
              { value: "json-to-csv", label: t.jsonToCsv },
              { value: "csv-to-json", label: t.csvToJson },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">{t.delimiter}</span>
            <SegmentedControl
              value={toCsv && delimiter === "auto" ? "," : delimiter}
              onChange={setDelimiter}
              label={t.delimiter}
              options={delimiterOptions}
            />
          </div>
          <label className="flex items-center gap-1.5 text-xs text-foreground">
            <input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} className="size-3.5 accent-emerald-600" />
            {t.header}
          </label>
          {toCsv ? (
            <label className="flex items-center gap-1.5 text-xs text-foreground">
              <input type="checkbox" checked={flatten} onChange={(e) => setFlatten(e.target.checked)} className="size-3.5 accent-emerald-600" />
              {t.flatten}
            </label>
          ) : (
            <>
              <label className="flex items-center gap-1.5 text-xs text-foreground">
                <input type="checkbox" checked={typed} onChange={(e) => setTyped(e.target.checked)} className="size-3.5 accent-emerald-600" />
                {t.typed}
              </label>
              <label className="flex items-center gap-1.5 text-xs text-foreground">
                <input type="checkbox" checked={unflatten} onChange={(e) => setUnflatten(e.target.checked)} className="size-3.5 accent-emerald-600" />
                {t.unflatten}
              </label>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">{t.indent}</span>
                <SegmentedControl
                  value={indent}
                  onChange={setIndent}
                  label={t.indent}
                  role="radiogroup"
                  mono
                  options={[
                    { value: 2, label: "2" },
                    { value: 4, label: "4" },
                  ]}
                />
              </div>
            </>
          )}
        </div>

        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                {t.input} · {toCsv ? "JSON" : "CSV"}
              </h3>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setInput(toCsv ? SAMPLE_JSON : SAMPLE_CSV)}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                {t.sample}
              </Button>
            </div>
            <textarea
              {...fileDrop}
              aria-label={t.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="min-h-0 flex-1 resize-none rounded-lg border border-border/80 bg-background/70 p-3 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
            <p className="shrink-0 text-[11px] text-muted-foreground">{t.fileHint}</p>
          </section>

          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                {t.output} · {toCsv ? "CSV" : "JSON"}
              </h3>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="xs" onClick={() => void copy(output)} disabled={!output} className="h-7 gap-1 text-xs">
                  <Copy className="size-3" />
                  {t.copy}
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    download(output, toCsv ? "converted.csv" : "converted.json", toCsv ? "text/csv" : "application/json")
                  }
                  disabled={!output}
                  className="h-7 gap-1 text-xs"
                >
                  <Download className="size-3" />
                  {t.download}
                </Button>
              </div>
            </div>
            {result.ok ? (
              <textarea
                aria-label={t.output}
                readOnly
                value={output}
                spellCheck={false}
                className="min-h-0 flex-1 resize-none rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/30"
              />
            ) : (
              <div role="alert" className="flex min-h-0 flex-1 items-start gap-2 overflow-auto rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-destructive">{t.error}</p>
                  <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-destructive">{localizeError(result.error, language)}</pre>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
