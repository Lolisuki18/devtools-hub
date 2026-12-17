"use client";

import { useTextFileDrop } from "@/lib/use-file-drop";
import { STRINGS } from "./ef-core-to-sql.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { useState,useMemo,useEffect,useCallback,useRef } from "react";
import {
Sparkles,
ChevronDown,
Copy,
Download,
Eraser,
Settings2,
FileCode2,
Database,
type LucideIcon
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import {
parseEFCoreEntities,
DEFAULT_EF_CORE_OPTIONS,
EF_CORE_PRESETS,
type EFCoreToSqlOptions,
type EFCorePreset,
type ParseResult,
} from "@/lib/ef-core-to-sql-utils";
import { SqlOutputViewer } from "@/components/tools/ef-core-to-sql/sql-output-viewer";
import { EfCoreSettingsPanel } from "./ef-core-settings-panel";
import { EfCoreEntityStrip } from "./ef-core-entity-strip";
import {
DropdownMenu,
DropdownMenuContent,
DropdownMenuItem,
DropdownMenuLabel,
DropdownMenuSeparator,
DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EFCoreToSqlProps {
  icon?: LucideIcon;
}

export function EFCoreToSql({ icon: Icon = Database }: EFCoreToSqlProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { language } = useLanguage();

  const [rawCode, setRawCode] = useState(EF_CORE_PRESETS[0].code);
  const [options, setOptions] = useState<EFCoreToSqlOptions>(DEFAULT_EF_CORE_OPTIONS);
  const [showSettings, setShowSettings] = useState(false);
  const [result, setResult] = useState<ParseResult>({
    sql: "",
    entities: [],
    tablesCount: 0,
    columnsCount: 0,
    warnings: [],
    errors: [],
  });

  // Line numbers sync for left editor
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const inputLines = useMemo(() => {
    if (!rawCode) return [1];
    return rawCode.split("\n").map((_, i) => i + 1);
  }, [rawCode]);

  const runParser = useCallback(
    (input: string, opts: EFCoreToSqlOptions) => {
      const parsed = parseEFCoreEntities(input, opts);
      setResult(parsed);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      runParser(rawCode, options);
    }, 120);
    return () => clearTimeout(timer);
  }, [rawCode, options, runParser]);

  // Handle Tab key inside textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const spaces = "    ";

      const updated =
        rawCode.substring(0, start) + spaces + rawCode.substring(end);
      setRawCode(updated);

      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + spaces.length;
      });
    }
  };

  const handleApplyPreset = (preset: EFCorePreset) => {
    setRawCode(preset.code);
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.nameVi}"`
        : `Loaded preset "${preset.nameEn}"`
    );
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawCode(text);
        toast.success(
          ui.pastedCodeFromClipboard
        );
      }
    } catch {
      toast.error(
        ui.cannotReadClipboard
      );
    }
  };

  const handleClear = () => {
    setRawCode("");
    toast.info(ui.clearedInput);
  };

  const handleCopyInput = async () => {
    if (!rawCode) return;
    await copy(rawCode);
  };

  const handleCopyActive = async () => {
    if (!result.sql) return;
    await copy(result.sql);
  };

  const handleDownloadActive = () => {
    if (!result.sql) return;
    try {
      const filename =
        result.entities.length === 1
          ? `${result.entities[0].tableName || "schema"}.sql`
          : "efcore_schema.sql";
      const blob = new Blob([result.sql], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(
        fmt(ui.downloaded, { filename })
      );
    } catch {
      toast.error(
        ui.cannotDownloadFile
      );
    }
  };

  const fileDrop = useTextFileDrop((text) => setRawCode(text));

  return (
    <ToolLayout
      title={
        ui.cEfCoreEntityTo
      }
      description={
        ui.convertCPocoClassesWith
      }
      icon={Icon}
      actions={
        <>
          <ShareButton persistKey="ef-core-to-sql"
            value={{ rawCode, options }}
            apply={(s) => {
              if (typeof s?.rawCode === "string") setRawCode(s.rawCode);
              if (s?.options && typeof s.options === "object") setOptions((o) => ({ ...o, ...s.options }));
            }}
          />
          {/* Quick preset buttons for instant loading */}
          <div className="hidden xl:flex items-center gap-1.5 mr-1">
            <Button
              variant="outline"
              size="xs"
              onClick={() => handleApplyPreset(EF_CORE_PRESETS[0])}
              className="h-8 text-xs font-medium border-border/80 hover:border-emerald-500/50"
            >
              User Entity
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => handleApplyPreset(EF_CORE_PRESETS[1])}
              className="h-8 text-xs font-medium border-border/80 hover:border-emerald-500/50"
            >
              Product Entity
            </Button>
          </div>

          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{ui.entityPresets}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectSampleEntity}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {EF_CORE_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start py-2 cursor-pointer gap-0.5"
                >
                  <span className="font-medium text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">
                    {language === "vi"
                      ? preset.descriptionVi
                      : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Settings Toggle */}
          <Button
            variant={showSettings ? "default" : "outline"}
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
            className={`gap-1.5 ${
              showSettings
                ? "bg-emerald-700 text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-700"
                : ""
            }`}
          >
            <Settings2 className="size-3.5" />
            <span className="hidden sm:inline">
              {ui.sqlOptions}
            </span>
          </Button>

          {/* Copy SQL */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyActive}
            disabled={!result.sql || result.errors.length > 0}
            className="gap-1.5"
          >
            <Copy className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {ui.copySql}
            </span>
          </Button>

          {/* Download SQL */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadActive}
            disabled={!result.sql || result.errors.length > 0}
            className="gap-1.5"
          >
            <Download className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {ui.downloadSql}
            </span>
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!rawCode}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title="Xóa nội dung nhập"
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Collapsible Settings Panel */}
        {showSettings && <EfCoreSettingsPanel options={options} setOptions={setOptions} ui={ui} />}

        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Left Column: C# POCO Editor */}
          <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
            {/* Input Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span className="font-mono text-xs font-bold text-foreground">
                  Entity.cs
                </span>
                <Badge
                  variant="outline"
                  className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                >
                  C# EF Core
                </Badge>
              </div>

              <div className="flex items-center gap-1">
                {rawCode && (
                  <span
                    className="hidden sm:inline font-mono text-[11px] text-muted-foreground mr-1"
                    suppressHydrationWarning
                  >
                    {inputLines.length} {ui.lines} •{" "}
                    {rawCode.length.toLocaleString("en-US")}{" "}
                    {ui.chars}
                  </span>
                )}

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handlePaste}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {ui.paste}
                </Button>

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleCopyInput}
                  disabled={!rawCode}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {ui.copy}
                </Button>
              </div>
            </div>

            {/* Editor Area with Synced Line Numbers */}
            <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50 flex">
              {/* Line numbers column */}
              <div
                ref={lineNumbersRef}
                aria-hidden="true"
                className="select-none shrink-0 py-3 pl-3 pr-3 text-right text-muted-foreground border-r border-border/50 font-mono bg-muted/10 text-[11px] overflow-hidden leading-relaxed"
              >
                {inputLines.map((num) => (
                  <div key={num}>{num}</div>
                ))}
              </div>

              {/* Textarea */}
              <textarea {...fileDrop}
                ref={textareaRef}
                value={rawCode}
                onChange={(e) => setRawCode(e.target.value)}
                onScroll={handleSyncScroll}
                onKeyDown={handleKeyDown}
                placeholder={
                  ui.pasteCPocoClassCode
                }
                spellCheck={false}
                className="min-w-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
              />
            </div>
          </div>

          {/* Right Column: SQL Output Viewer */}
          <SqlOutputViewer
            sql={result.sql}
            entities={result.entities}
            tablesCount={result.tablesCount}
            columnsCount={result.columnsCount}
            warnings={result.warnings}
            errors={result.errors}
          />
        </div>

        {/* Entities Summary Strip */}
        {result.entities.length > 0 && <EfCoreEntityStrip entities={result.entities} ui={ui} />}
      </div>
    </ToolLayout>
  );
}
