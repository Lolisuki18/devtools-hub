"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Sparkles,
  ChevronDown,
  Copy,
  Download,
  Eraser,
  Settings2,
  FileCode2,
  Database,
  Table,
  Columns3,
  Key,
  ShieldCheck,
  Check,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/language-provider";
import {
  parseEFCoreEntities,
  DEFAULT_EF_CORE_OPTIONS,
  EF_CORE_PRESETS,
  type EFCoreToSqlOptions,
  type EFCorePreset,
  type ParseResult,
  type NamingConvention,
  type IdentityStyle,
} from "@/lib/ef-core-to-sql-utils";
import { SqlOutputViewer } from "@/components/tools/ef-core-to-sql/sql-output-viewer";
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
  const { dict, language } = useLanguage();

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
          language === "vi"
            ? "Đã dán mã từ clipboard"
            : "Pasted code from clipboard"
        );
      }
    } catch {
      toast.error(
        language === "vi"
          ? "Không thể đọc từ clipboard"
          : "Cannot read clipboard"
      );
    }
  };

  const handleClear = () => {
    setRawCode("");
    toast.info(language === "vi" ? "Đã xóa nội dung" : "Cleared input");
  };

  const handleCopyInput = async () => {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleCopyActive = async () => {
    if (!result.sql) return;
    try {
      await navigator.clipboard.writeText(result.sql);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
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
        language === "vi" ? `Đã tải về ${filename}` : `Downloaded ${filename}`
      );
    } catch {
      toast.error(
        language === "vi" ? "Không thể tải tệp tin." : "Cannot download file."
      );
    }
  };

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "C# EF Core Entity sang PostgreSQL DDL"
          : "C# EF Core Entity to PostgreSQL DDL"
      }
      description={
        language === "vi"
          ? "Chuyển đổi các lớp C# POCO Entity Framework Core thành câu lệnh SQL CREATE TABLE cho PostgreSQL với kiểu dữ liệu, khóa chính, khóa ngoại và chỉ mục chính xác."
          : "Convert C# POCO classes with EF Core Data Annotations into raw PostgreSQL CREATE TABLE DDL with exact types, constraints, and indexes."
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
              <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{language === "vi" ? "Mẫu Entity" : "Entity Presets"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn thực thể mẫu có sẵn" : "Select Sample Entity"}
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
                ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                : ""
            }`}
          >
            <Settings2 className="size-3.5" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Tùy chọn SQL" : "SQL Options"}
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
            <Copy className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Sao chép SQL" : "Copy SQL"}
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
            <Download className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Tải về .sql" : "Download .sql"}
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
        {showSettings && (
          <div className="shrink-0 rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <Settings2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-semibold text-foreground">
                  {language === "vi"
                    ? "Cấu hình chuyển đổi DDL PostgreSQL"
                    : "PostgreSQL DDL Generation Settings"}
                </span>
              </div>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setOptions(DEFAULT_EF_CORE_OPTIONS)}
                className="h-6 text-[11px] text-muted-foreground hover:text-foreground"
              >
                {language === "vi" ? "Đặt lại mặc định" : "Reset defaults"}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs">
              {/* Naming Convention */}
              <div className="space-y-1.5">
                <label className="font-medium text-foreground block">
                  {language === "vi" ? "Quy chuẩn đặt tên (Casing)" : "Naming Convention"}
                </label>
                <select
                  value={options.namingConvention}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      namingConvention: e.target.value as NamingConvention,
                    })
                  }
                  className="w-full h-8 rounded-md border border-input bg-background px-2.5 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
                >
                  <option value="snake_case">snake_case (PostgreSQL Standard)</option>
                  <option value="camelCase">camelCase</option>
                  <option value="PascalCase">PascalCase (Preserve C#)</option>
                  <option value="UPPER_SNAKE_CASE">UPPER_SNAKE_CASE</option>
                </select>
              </div>

              {/* Identity Style */}
              <div className="space-y-1.5">
                <label className="font-medium text-foreground block">
                  {language === "vi" ? "Khóa chính tự tăng (Identity)" : "Identity Style"}
                </label>
                <select
                  value={options.identityStyle}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      identityStyle: e.target.value as IdentityStyle,
                    })
                  }
                  className="w-full h-8 rounded-md border border-input bg-background px-2.5 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
                >
                  <option value="identity">
                    GENERATED BY DEFAULT AS IDENTITY (SQL:2003)
                  </option>
                  <option value="serial">SERIAL / BIGSERIAL (Legacy PG)</option>
                  <option value="none">Không sinh tự động (None)</option>
                </select>
              </div>

              {/* Toggles Column 1 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">IF NOT EXISTS</span>
                  <Switch
                    size="sm"
                    checked={options.ifNotExists}
                    onCheckedChange={(val) =>
                      setOptions({ ...options, ifNotExists: val })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">DROP TABLE IF EXISTS</span>
                  <Switch
                    size="sm"
                    checked={options.dropTableIfExists}
                    onCheckedChange={(val) =>
                      setOptions({ ...options, dropTableIfExists: val })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    {language === "vi" ? "Tự động số nhiều tên bảng" : "Pluralize table names"}
                  </span>
                  <Switch
                    size="sm"
                    checked={options.pluralizeTableNames}
                    onCheckedChange={(val) =>
                      setOptions({ ...options, pluralizeTableNames: val })
                    }
                  />
                </div>
              </div>

              {/* Toggles Column 2 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    {language === "vi" ? "Tạo Index (CREATE INDEX)" : "Generate Indexes"}
                  </span>
                  <Switch
                    size="sm"
                    checked={options.includeIndexes}
                    onCheckedChange={(val) =>
                      setOptions({ ...options, includeIndexes: val })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    {language === "vi" ? "Khóa ngoại (FOREIGN KEY)" : "Foreign Keys"}
                  </span>
                  <Switch
                    size="sm"
                    checked={options.includeForeignKeys}
                    onCheckedChange={(val) =>
                      setOptions({ ...options, includeForeignKeys: val })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    {language === "vi" ? "UUID gen_random_uuid()" : "UUID defaults"}
                  </span>
                  <Switch
                    size="sm"
                    checked={options.generateUuidDefaults}
                    onCheckedChange={(val) =>
                      setOptions({ ...options, generateUuidDefaults: val })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Left Column: C# POCO Editor */}
          <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
            {/* Input Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                <span className="font-mono text-xs font-bold text-foreground">
                  Entity.cs
                </span>
                <Badge
                  variant="outline"
                  className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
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
                    {inputLines.length} {language === "vi" ? "dòng" : "lines"} •{" "}
                    {rawCode.length.toLocaleString("en-US")}{" "}
                    {language === "vi" ? "ký tự" : "chars"}
                  </span>
                )}

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handlePaste}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {language === "vi" ? "Dán" : "Paste"}
                </Button>

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleCopyInput}
                  disabled={!rawCode}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {language === "vi" ? "Sao chép" : "Copy"}
                </Button>
              </div>
            </div>

            {/* Editor Area with Synced Line Numbers */}
            <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50 flex">
              {/* Line numbers column */}
              <div
                ref={lineNumbersRef}
                aria-hidden="true"
                className="select-none shrink-0 py-3 pl-3 pr-3 text-right text-muted-foreground/40 border-r border-border/50 font-mono bg-muted/10 text-[11px] overflow-hidden leading-relaxed"
              >
                {inputLines.map((num) => (
                  <div key={num}>{num}</div>
                ))}
              </div>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={rawCode}
                onChange={(e) => setRawCode(e.target.value)}
                onScroll={handleSyncScroll}
                onKeyDown={handleKeyDown}
                placeholder={
                  language === "vi"
                    ? "Dán mã lớp C# Entity vào đây (ví dụ: public class User { [Key] public int Id { get; set; } })..."
                    : "Paste C# POCO class code here (e.g. public class User { [Key] public int Id { get; set; } })..."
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
        {result.entities.length > 0 && (
          <div className="shrink-0 flex items-center gap-2 overflow-x-auto py-1 px-1 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground shrink-0 flex items-center gap-1">
              <Table className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              {language === "vi" ? "Bảng phát hiện:" : "Detected Tables:"}
            </span>
            {result.entities.map((ent, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="h-6 px-2 text-[11px] font-mono gap-1.5 border-border shrink-0 bg-background"
              >
                <span className="font-bold text-foreground">
                  {ent.schema ? `${ent.schema}.${ent.tableName}` : ent.tableName}
                </span>
                <span className="text-muted-foreground text-[10px]">
                  ({ent.columns.length} cols
                  {ent.indexes.length > 0 && `, ${ent.indexes.length} idx`}
                  {ent.foreignKeys.length > 0 && `, ${ent.foreignKeys.length} fk`})
                </span>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
