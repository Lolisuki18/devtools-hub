"use client";

import { STRINGS } from "./ef-core-to-sql.strings";
import { fmt,useToolStrings } from "@/lib/i18n/tool-strings";
import { useState,useEffect,useCallback } from "react";
import {
Sparkles,
ChevronDown,
Copy,
Download,
Eraser,
Settings2,Database,
type LucideIcon
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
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
import { EfCoreCodeEditor } from "./ef-core-code-editor";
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
            <span className="sr-only sm:not-sr-only">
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
            <span className="sr-only sm:not-sr-only">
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
            <span className="sr-only sm:not-sr-only">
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
          <EfCoreCodeEditor rawCode={rawCode} setRawCode={setRawCode} onPaste={handlePaste} onCopyInput={handleCopyInput} ui={ui} />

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
