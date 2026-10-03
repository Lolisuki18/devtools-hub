"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Copy, Eraser, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import {
  BYTE_UNITS,
  NUMBER_BASES,
  bitLength,
  convertBytes,
  convertColor,
  formatInteger,
  parseInteger,
  type NumberBase,
} from "@/lib/unit-convert-utils";

interface UnitConverterProps {
  icon: LucideIcon;
}

type Tab = "number" | "bytes" | "color";

function CopyRow({ label, value, onCopy, copyLabel }: { label: string; value: string; onCopy: (v: string) => void; copyLabel: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/40 px-3 py-2 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="break-all font-mono text-xs text-foreground">{value}</p>
      </div>
      <button
        type="button"
        onClick={() => onCopy(value)}
        aria-label={copyLabel}
        className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Copy className="size-3.5" />
      </button>
    </div>
  );
}

export function UnitConverter({ icon }: UnitConverterProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [tab, setTab] = useState<Tab>("number");
  const [numberInput, setNumberInput] = useState("255");
  const [numberBase, setNumberBase] = useState<NumberBase>(10);
  const [byteAmount, setByteAmount] = useState("1");
  const [byteUnit, setByteUnit] = useState("GiB");
  const [colorInput, setColorInput] = useState("#3b82f6");

  const integer = useMemo(() => parseInteger(numberInput, numberBase), [numberInput, numberBase]);
  const bytes = useMemo(() => convertBytes(byteAmount, byteUnit), [byteAmount, byteUnit]);
  const color = useMemo(() => convertColor(colorInput), [colorInput]);

  const t = {
    title: isVi ? "Đổi số, dung lượng & màu" : "Number, Byte & Colour Converter",
    description: isVi
      ? "Đổi hệ cơ số (BIN/OCT/DEC/HEX), dung lượng (KB↔KiB…) và màu (HEX/RGB/HSL/OKLCH) tức thì."
      : "Convert number bases (BIN/OCT/DEC/HEX), byte sizes (KB↔KiB…) and colours (HEX/RGB/HSL/OKLCH) instantly.",
    number: isVi ? "Hệ cơ số" : "Number bases",
    bytes: isVi ? "Dung lượng" : "Byte sizes",
    color: isVi ? "Màu sắc" : "Colour",
    inputAs: isVi ? "Nhập theo hệ" : "Input base",
    invalidNumber: isVi ? "Số không hợp lệ cho hệ cơ số này" : "Not a valid number for this base",
    bits: isVi ? "Độ dài bit" : "Bit length",
    amount: isVi ? "Giá trị" : "Amount",
    unit: isVi ? "Đơn vị" : "Unit",
    decimal: isVi ? "Hệ thập phân (SI): 1 KB = 1000 B" : "Decimal (SI): 1 KB = 1000 B",
    binary: isVi ? "Hệ nhị phân (IEC): 1 KiB = 1024 B" : "Binary (IEC): 1 KiB = 1024 B",
    invalidAmount: isVi ? "Nhập một số không âm" : "Enter a non-negative number",
    colorHint: isVi ? "Chấp nhận #hex, rgb(), hsl(), oklch() hoặc tên màu CSS" : "Accepts #hex, rgb(), hsl(), oklch() or a CSS colour name",
    invalidColor: isVi ? "Màu không hợp lệ" : "Invalid colour",
    copy: isVi ? "Sao chép" : "Copy",
  };

  function copy(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "number", label: t.number },
    { id: "bytes", label: t.bytes },
    { id: "color", label: t.color },
  ];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="unit-converter"
            value={{ tab, numberInput, numberBase, byteAmount, byteUnit, colorInput }}
            apply={(s) => {
              if (s?.tab === "number" || s?.tab === "bytes" || s?.tab === "color") setTab(s.tab);
              if (typeof s?.numberInput === "string") setNumberInput(s.numberInput);
              if (s?.numberBase === 2 || s?.numberBase === 8 || s?.numberBase === 10 || s?.numberBase === 16) setNumberBase(s.numberBase);
              if (typeof s?.byteAmount === "string") setByteAmount(s.byteAmount);
              if (typeof s?.byteUnit === "string" && BYTE_UNITS.some((u) => u.id === s.byteUnit)) setByteUnit(s.byteUnit);
              if (typeof s?.colorInput === "string") setColorInput(s.colorInput);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setNumberInput("");
              setByteAmount("");
              setColorInput("");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{tabs.find((x) => x.id === tab)?.label}</span>}
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div role="tablist" className="flex w-fit shrink-0 gap-1 rounded-lg border border-border bg-muted/30 p-0.5">
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => setTab(x.id)}
              className={cn(
                "rounded-md px-4 py-1.5 text-xs font-semibold transition-colors",
                tab === x.id
                  ? "bg-background text-emerald-700 shadow-xs dark:text-emerald-400"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {x.label}
            </button>
          ))}
        </div>

        {tab === "number" && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={numberInput}
                onChange={(e) => setNumberInput(e.target.value)}
                spellCheck={false}
                aria-label={t.number}
                className={cn(
                  "h-11 min-w-[220px] flex-1 rounded-lg border bg-background px-3 font-mono text-sm outline-none transition-all",
                  numberInput && integer === null
                    ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                    : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                )}
              />
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">{t.inputAs}</span>
                {NUMBER_BASES.map((b) => (
                  <button
                    key={b.base}
                    type="button"
                    onClick={() => setNumberBase(b.base)}
                    aria-pressed={numberBase === b.base}
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-mono text-xs transition-colors",
                      numberBase === b.base
                        ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
            {numberInput && integer === null && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5" />
                {t.invalidNumber}
              </p>
            )}
            {integer !== null && (
              <div className="rounded-xl border border-border bg-card/40">
                {NUMBER_BASES.map((b) => (
                  <CopyRow
                    key={b.base}
                    label={`${b.label} (${b.base})`}
                    value={`${b.prefix}${formatInteger(integer, b.base)}`}
                    onCopy={copy}
                    copyLabel={t.copy}
                  />
                ))}
                <CopyRow label={t.bits} value={`${bitLength(integer)} bit`} onCopy={copy} copyLabel={t.copy} />
              </div>
            )}
          </section>
        )}

        {tab === "bytes" && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={byteAmount}
                onChange={(e) => setByteAmount(e.target.value)}
                inputMode="decimal"
                spellCheck={false}
                aria-label={t.amount}
                className={cn(
                  "h-11 min-w-[160px] flex-1 rounded-lg border bg-background px-3 font-mono text-sm outline-none transition-all",
                  byteAmount && !bytes
                    ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                    : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                )}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground">{t.unit}</span>
                {BYTE_UNITS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setByteUnit(u.id)}
                    aria-pressed={byteUnit === u.id}
                    className={cn(
                      "rounded-md border px-2 py-1 font-mono text-[11px] transition-colors",
                      byteUnit === u.id
                        ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>
            {byteAmount && !bytes && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5" />
                {t.invalidAmount}
              </p>
            )}
            {bytes && (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {[
                  { title: t.decimal, binary: false },
                  { title: t.binary, binary: true },
                ].map((group) => (
                  <div key={group.title} className="rounded-xl border border-border bg-card/40">
                    <p className="border-b border-border/40 px-3 py-2 text-[11px] font-semibold text-muted-foreground">{group.title}</p>
                    {BYTE_UNITS.filter((u) => u.binary === group.binary || u.id === "B").map((u) => (
                      <CopyRow key={u.id} label={u.label} value={bytes[u.id]} onCopy={copy} copyLabel={t.copy} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "color" && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div
                aria-hidden
                className="size-11 shrink-0 rounded-lg border border-border"
                style={{ background: color?.hex ?? "transparent" }}
              />
              <input
                value={colorInput}
                onChange={(e) => setColorInput(e.target.value)}
                spellCheck={false}
                aria-label={t.color}
                className={cn(
                  "h-11 flex-1 rounded-lg border bg-background px-3 font-mono text-sm outline-none transition-all",
                  colorInput && !color
                    ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                    : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                )}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">{t.colorHint}</p>
            {colorInput && !color && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5" />
                {t.invalidColor}
              </p>
            )}
            {color && (
              <div className="rounded-xl border border-border bg-card/40">
                <CopyRow label="HEX" value={color.hex} onCopy={copy} copyLabel={t.copy} />
                <CopyRow label="RGB" value={color.rgb} onCopy={copy} copyLabel={t.copy} />
                <CopyRow label="HSL" value={color.hsl} onCopy={copy} copyLabel={t.copy} />
                <CopyRow label="OKLCH" value={color.oklch} onCopy={copy} copyLabel={t.copy} />
              </div>
            )}
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
