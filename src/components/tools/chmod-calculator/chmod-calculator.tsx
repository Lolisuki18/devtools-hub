"use client";

import { useState } from "react";
import { AlertTriangle, Copy, Eraser, Info, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import {
  BIT_LIST,
  WHO_LIST,
  analyzePermissions,
  emptyPermissions,
  fromOctal,
  fromSymbolic,
  toOctal,
  toSymbolic,
  type Bit,
  type Permissions,
  type PermissionNote,
  type Who,
} from "@/lib/chmod-utils";

interface ChmodCalculatorProps {
  icon: LucideIcon;
}

const PRESETS: { octal: string; vi: string; en: string }[] = [
  { octal: "644", vi: "Tệp thường (rw-r--r--)", en: "Regular file (rw-r--r--)" },
  { octal: "755", vi: "Thư mục / script (rwxr-xr-x)", en: "Directory / script (rwxr-xr-x)" },
  { octal: "600", vi: "Khóa riêng tư SSH (rw-------)", en: "SSH private key (rw-------)" },
  { octal: "700", vi: "Chỉ chủ sở hữu (rwx------)", en: "Owner only (rwx------)" },
  { octal: "777", vi: "Mọi quyền — nguy hiểm", en: "Everything — dangerous" },
  { octal: "1777", vi: "Thư mục /tmp (sticky)", en: "/tmp style (sticky)" },
];

export function ChmodCalculator({ icon }: ChmodCalculatorProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [perms, setPerms] = useState<Permissions>(() => fromOctal("644") ?? emptyPermissions());
  const [octalDraft, setOctalDraft] = useState<string | null>(null);
  const [symbolicDraft, setSymbolicDraft] = useState<string | null>(null);
  const [path, setPath] = useState("file.txt");
  const [recursive, setRecursive] = useState(false);

  const octal = toOctal(perms);
  const symbolic = toSymbolic(perms);
  const notes = analyzePermissions(perms);
  const safePath = /^[\w./~-]+$/.test(path) ? path : `'${path.replace(/'/g, `'\\''`)}'`;
  const command = `chmod ${recursive ? "-R " : ""}${octal} ${safePath || "file"}`;

  const whoLabels: Record<Who, string> = {
    owner: isVi ? "Chủ sở hữu (u)" : "Owner (u)",
    group: isVi ? "Nhóm (g)" : "Group (g)",
    others: isVi ? "Người khác (o)" : "Others (o)",
  };
  const bitLabels: Record<Bit, string> = {
    read: isVi ? "Đọc (r) 4" : "Read (r) 4",
    write: isVi ? "Ghi (w) 2" : "Write (w) 2",
    execute: isVi ? "Thực thi (x) 1" : "Execute (x) 1",
  };
  const noteText: Record<PermissionNote["key"], string> = {
    worldWritable: isVi ? "Người khác có quyền ghi — bất kỳ ai trên máy cũng sửa được tệp này." : "Others can write — anyone on the system can modify this file.",
    setuid: isVi ? "setuid/setgid chạy chương trình với quyền của chủ sở hữu/nhóm — chỉ dùng khi thật sự cần." : "setuid/setgid runs the program with the owner's/group's privileges — only use when truly needed.",
    noOwnerRead: isVi ? "Chủ sở hữu không đọc được nhưng nhóm/người khác thì được — cấu hình bất thường." : "The owner can't read but group/others can — an unusual setup.",
    stickyDir: isVi ? "Sticky bit trên thư mục: chỉ chủ tệp mới xóa/đổi tên được tệp của mình (như /tmp)." : "Sticky bit on a directory: only a file's owner can delete or rename it (like /tmp).",
  };

  const t = {
    title: isVi ? "Máy tính quyền chmod" : "chmod Permission Calculator",
    description: isVi
      ? "Chọn quyền bằng ô tick, đổi qua lại giữa số bát phân (755) và ký hiệu (rwxr-xr-x), sinh sẵn lệnh chmod."
      : "Tick permissions, convert between octal (755) and symbolic (rwxr-xr-x), and get a ready-to-run chmod command.",
    special: isVi ? "Bit đặc biệt" : "Special bits",
    setuid: "setuid (4)",
    setgid: "setgid (2)",
    sticky: "sticky (1)",
    octalLabel: isVi ? "Dạng bát phân" : "Octal",
    symbolicLabel: isVi ? "Dạng ký hiệu" : "Symbolic",
    command: isVi ? "Lệnh" : "Command",
    pathLabel: isVi ? "Đường dẫn" : "Path",
    recursive: isVi ? "Đệ quy (-R)" : "Recursive (-R)",
    presets: isVi ? "Mẫu thường dùng" : "Common modes",
    copy: isVi ? "Sao chép" : "Copy",
    invalid: isVi ? "Không hợp lệ" : "Invalid",
  };

  function setBit(who: Who, bit: Bit, value: boolean) {
    setPerms((p) => ({ ...p, [who]: { ...p[who], [bit]: value } }));
    setOctalDraft(null);
    setSymbolicDraft(null);
  }

  function copy(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  const octalInvalid = octalDraft !== null && fromOctal(octalDraft) === null;
  const symbolicInvalid = symbolicDraft !== null && fromSymbolic(symbolicDraft) === null;

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="chmod-calculator"
            value={{ octal, path, recursive }}
            apply={(s) => {
              const parsed = typeof s?.octal === "string" ? fromOctal(s.octal) : null;
              if (parsed) setPerms(parsed);
              if (typeof s?.path === "string") setPath(s.path);
              if (typeof s?.recursive === "boolean") setRecursive(s.recursive);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => copy(command)} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{t.copy}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPerms(emptyPermissions());
              setOctalDraft(null);
              setSymbolicDraft(null);
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">{octal}</span>
          <span className="font-mono">{symbolic}</span>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {/* Result row */}
        <section className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
            <label htmlFor="chmod-octal" className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {t.octalLabel}
            </label>
            <input
              id="chmod-octal"
              value={octalDraft ?? octal}
              onChange={(e) => {
                const value = e.target.value;
                setOctalDraft(value);
                const parsed = fromOctal(value);
                if (parsed) setPerms(parsed);
              }}
              onBlur={() => setOctalDraft(null)}
              spellCheck={false}
              aria-invalid={octalInvalid}
              className={cn(
                "mt-1 h-12 w-full rounded-lg border bg-background px-3 font-mono text-2xl font-bold tracking-widest outline-none",
                octalInvalid ? "border-destructive/50" : "border-input focus:border-emerald-500/60"
              )}
            />
            {octalInvalid && <p className="mt-1 text-xs text-destructive">{t.invalid}</p>}
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
            <label htmlFor="chmod-symbolic" className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {t.symbolicLabel}
            </label>
            <input
              id="chmod-symbolic"
              value={symbolicDraft ?? symbolic}
              onChange={(e) => {
                const value = e.target.value;
                setSymbolicDraft(value);
                const parsed = fromSymbolic(value);
                if (parsed) setPerms(parsed);
              }}
              onBlur={() => setSymbolicDraft(null)}
              spellCheck={false}
              aria-invalid={symbolicInvalid}
              className={cn(
                "mt-1 h-12 w-full rounded-lg border bg-background px-3 font-mono text-2xl font-bold tracking-widest outline-none",
                symbolicInvalid ? "border-destructive/50" : "border-input focus:border-emerald-500/60"
              )}
            />
            {symbolicInvalid && <p className="mt-1 text-xs text-destructive">{t.invalid}</p>}
          </div>
        </section>

        {/* Permission grid */}
        <section className="shrink-0 overflow-x-auto rounded-xl border border-border bg-card/40">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground">
                <th className="px-3 py-2 font-semibold" />
                {BIT_LIST.map((bit) => (
                  <th key={bit} className="px-3 py-2 text-center font-semibold">
                    {bitLabels[bit]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WHO_LIST.map((who) => (
                <tr key={who} className="border-b border-border/40 last:border-0">
                  <th scope="row" className="px-3 py-3 font-semibold text-foreground">
                    {whoLabels[who]}
                  </th>
                  {BIT_LIST.map((bit) => (
                    <td key={bit} className="px-3 py-3 text-center">
                      <Checkbox
                        checked={perms[who][bit]}
                        onCheckedChange={(checked) => setBit(who, bit, checked === true)}
                        aria-label={`${whoLabels[who]} ${bitLabels[bit]}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/60 px-3 py-3">
            <span className="text-xs font-semibold text-muted-foreground">{t.special}</span>
            {(["setuid", "setgid", "sticky"] as const).map((key) => (
              <label key={key} className="flex cursor-pointer items-center gap-1.5 text-xs">
                <Checkbox
                  checked={perms[key]}
                  onCheckedChange={(checked) => {
                    setPerms((p) => ({ ...p, [key]: checked === true }));
                    setOctalDraft(null);
                    setSymbolicDraft(null);
                  }}
                />
                <span className="font-mono">{t[key]}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Notes */}
        {notes.length > 0 && (
          <ul className="flex shrink-0 flex-col gap-1.5">
            {notes.map((note) => (
              <li
                key={note.key}
                className={cn(
                  "flex items-start gap-2 rounded-lg border px-3 py-2 text-xs",
                  note.level === "warning"
                    ? "border-amber-500/30 bg-amber-500/5 text-amber-800 dark:text-amber-300"
                    : "border-border bg-muted/30 text-muted-foreground"
                )}
              >
                {note.level === "warning" ? <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> : <Info className="mt-0.5 size-3.5 shrink-0" />}
                {noteText[note.key]}
              </li>
            ))}
          </ul>
        )}

        {/* Command */}
        <section className="flex shrink-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="chmod-path" className="text-xs font-semibold text-foreground">
              {t.pathLabel}
            </label>
            <input
              id="chmod-path"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              spellCheck={false}
              className="h-8 min-w-[160px] flex-1 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus:border-emerald-500/60"
            />
            <label className="flex cursor-pointer items-center gap-1.5 text-xs">
              <Checkbox checked={recursive} onCheckedChange={(c) => setRecursive(c === true)} />
              {t.recursive}
            </label>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2">
            <code className="break-all font-mono text-sm text-foreground">
              <span className="select-none text-muted-foreground">$ </span>
              {command}
            </code>
            <button
              type="button"
              onClick={() => copy(command)}
              aria-label={t.copy}
              className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Copy className="size-3.5" />
            </button>
          </div>
        </section>

        {/* Presets */}
        <section className="flex shrink-0 flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] text-muted-foreground">{t.presets}</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.octal}
              type="button"
              onClick={() => {
                const parsed = fromOctal(preset.octal);
                if (parsed) setPerms(parsed);
                setOctalDraft(null);
                setSymbolicDraft(null);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                octal === preset.octal
                  ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-border/80 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <span className="font-mono">{preset.octal}</span> · {isVi ? preset.vi : preset.en}
            </button>
          ))}
        </section>
      </div>
    </ToolLayout>
  );
}
