"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  AlertCircle,
  Terminal,
  ChevronDown,
  Copy,
  Download,
  Eraser,
  Sparkles,
  Container,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  parseDockerRunCommands,
  DEFAULT_DOCKER_OPTIONS,
  DOCKER_PRESETS,
  type DockerToComposeOptions,
  type DockerPreset,
  type ParseResult,
} from "@/lib/docker-to-compose-utils";
import { ComposeOutputViewer } from "@/components/tools/docker-to-compose/compose-output-viewer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DockerToComposeProps {
  icon: LucideIcon;
}

export function DockerToCompose({ icon }: DockerToComposeProps) {
  const { dict, language } = useLanguage();

  const initialPreset = DOCKER_PRESETS[0];
  const [rawCommand, setRawCommand] = useState(initialPreset.command);
  const [options, setOptions] = useState<DockerToComposeOptions>(DEFAULT_DOCKER_OPTIONS);
  const [result, setResult] = useState<ParseResult>({
    yaml: "",
    servicesCount: 0,
    warnings: [],
    errors: [],
  });

  // Line numbers sync
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const inputLines = useMemo(() => {
    if (!rawCommand) return [1];
    return rawCommand.split("\n").map((_, i) => i + 1);
  }, [rawCommand]);

  const runParser = useCallback(
    (input: string, opts: DockerToComposeOptions, lang: "vi" | "en") => {
      const parsed = parseDockerRunCommands(input, opts, lang);
      setResult(parsed);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      runParser(rawCommand, options, language);
    }, 150);
    return () => clearTimeout(timer);
  }, [rawCommand, options, language, runParser]);

  // Handlers
  const handleApplyPreset = (preset: DockerPreset) => {
    setRawCommand(preset.command);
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
        setRawCommand(text.trim());
        toast.success(
          language === "vi"
            ? "Đã dán lệnh từ clipboard"
            : "Pasted command from clipboard"
        );
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleClearAll = () => {
    setRawCommand("");
    setResult({
      yaml: "",
      servicesCount: 0,
      warnings: [],
      errors: [],
    });
    toast.info(dict.common.clear);
  };

  const handleCopyActive = async () => {
    if (!result.yaml) return;
    try {
      await navigator.clipboard.writeText(result.yaml);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleDownloadActive = () => {
    if (!result.yaml) return;
    try {
      const filename = "docker-compose.yml";
      const blob = new Blob([result.yaml], { type: "text/yaml;charset=utf-8" });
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

  // Pretty format multi-line with backslashes
  const handleFormatCommand = () => {
    if (!rawCommand.trim()) return;
    const normalized = rawCommand
      .replace(/\\\r?\n\s*/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Break lines before standard flags for readability
    const formatted = normalized.replace(
      /\s+(?=(-[a-zA-Z]|--[a-z0-9_-]+))/g,
      " \\\n  "
    );

    setRawCommand(formatted);
    toast.success(
      language === "vi" ? "Đã căn chỉnh lệnh với gạch chéo \\" : "Formatted with backslashes"
    );
  };

  const isValidCommand = result.servicesCount > 0 && result.errors.length === 0;

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Docker Run sang Docker Compose"
          : "Docker Run to Docker Compose"
      }
      description={
        language === "vi"
          ? "Chuyển đổi lệnh 'docker run' CLI dài và phức tạp thành file cấu hình 'docker-compose.yml' chuẩn xác, 100% trong trình duyệt."
          : "Convert complex 'docker run' CLI commands into formatted, production-ready 'docker-compose.yml' files instantly."
      }
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="docker-to-compose"
            value={{ rawCommand, options }}
            apply={(s) => {
              if (typeof s?.rawCommand === "string") setRawCommand(s.rawCommand);
              if (s?.options && typeof s.options === "object") setOptions((o) => ({ ...o, ...s.options }));
            }}
          />
          {/* Presets */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{language === "vi" ? "Lệnh mẫu" : "Sample Commands"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn mẫu container thử nghiệm" : "Select Sample"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {DOCKER_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex items-center justify-between py-2 cursor-pointer"
                >
                  <span className="font-medium text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy YAML */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyActive}
            disabled={!result.yaml || result.errors.length > 0}
            className="gap-1.5"
          >
            <Copy className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Sao chép YAML" : "Copy YAML"}
            </span>
          </Button>

          {/* Download YAML */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadActive}
            disabled={!result.yaml || result.errors.length > 0}
            className="gap-1.5"
          >
            <Download className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Tải về" : "Download"}
            </span>
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            {!rawCommand.trim() ? (
              <span className="text-muted-foreground">
                {language === "vi"
                  ? "Chờ nhập lệnh docker run..."
                  : "Waiting for docker run command..."}
              </span>
            ) : isValidCommand ? (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  {language === "vi"
                    ? `Hợp lệ (${result.servicesCount} dịch vụ)`
                    : `Valid (${result.servicesCount} services)`}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                <span>
                  {language === "vi" ? "Cần điều chỉnh cú pháp" : "Syntax error"}
                </span>
              </div>
            )}
            <span className="text-muted-foreground/40">•</span>
            <span
              className="font-mono text-muted-foreground text-[11px]"
              suppressHydrationWarning
            >
              {rawCommand.length.toLocaleString("en-US")} {dict.common.chars} (
              {inputLines.length} {language === "vi" ? "dòng" : "lines"})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Output:</span>
            <Badge
              variant="outline"
              className="h-5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            >
              Docker Compose / YAML
            </Badge>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Config toolbar */}
        <div className="flex shrink-0 flex-wrap items-center gap-4 rounded-xl border border-input bg-card/60 px-4 py-2.5 shadow-xs">
          {/* Version option */}
          <div className="flex items-center gap-1.5">
            <label className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
              Compose Spec:
            </label>
            <select
              value={options.version}
              onChange={(e) =>
                setOptions({
                  ...options,
                  version: e.target.value as DockerToComposeOptions["version"],
                })
              }
              className="h-7 rounded-md border border-input bg-background/80 px-2 font-mono text-xs font-semibold text-foreground outline-none focus:border-emerald-500/60 shadow-2xs cursor-pointer"
            >
              <option value="none">
                {language === "vi" ? "Chuẩn mới (Bỏ qua version)" : "Modern Spec (No version)"}
              </option>
              <option value="3.8">v3.8 (Phổ biến)</option>
              <option value="3">v3.0</option>
              <option value="2.4">v2.4</option>
            </select>
          </div>

          <div className="h-4 w-px bg-border/60" />

          {/* Environment format */}
          <div className="flex items-center gap-1.5">
            <label className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
              {language === "vi" ? "Định dạng Env:" : "Env Format:"}
            </label>
            <div className="flex items-center rounded-md border border-border/80 bg-background/80 p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setOptions({ ...options, envFormat: "object" })}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-all cursor-pointer ${
                  options.envFormat === "object"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                KEY: &quot;val&quot;
              </button>
              <button
                type="button"
                onClick={() => setOptions({ ...options, envFormat: "array" })}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-all cursor-pointer ${
                  options.envFormat === "array"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                - KEY=val
              </button>
            </div>
          </div>

          <div className="h-4 w-px bg-border/60" />

          {/* Auto declare volumes */}
          <label className="flex cursor-pointer items-center gap-1.5 select-none">
            <input
              type="checkbox"
              checked={options.autoDeclareVolumes}
              onChange={(e) =>
                setOptions({ ...options, autoDeclareVolumes: e.target.checked })
              }
              className="size-3.5 accent-emerald-600 cursor-pointer"
            />
            <span className="text-xs text-foreground font-medium">
              {language === "vi" ? "Tự khai báo named volumes" : "Auto declare volumes"}
            </span>
          </label>

          {/* Auto declare networks */}
          <label className="flex cursor-pointer items-center gap-1.5 select-none">
            <input
              type="checkbox"
              checked={options.autoDeclareNetworks}
              onChange={(e) =>
                setOptions({ ...options, autoDeclareNetworks: e.target.checked })
              }
              className="size-3.5 accent-emerald-600 cursor-pointer"
            />
            <span className="text-xs text-foreground font-medium">
              {language === "vi" ? "Tự khai báo networks" : "Auto declare networks"}
            </span>
          </label>
        </div>

        {/* Split workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT: CLI Input */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-semibold text-foreground">
                  {language === "vi"
                    ? "Câu lệnh Docker Run CLI đầu vào"
                    : "Raw Docker Run CLI"}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleFormatCommand}
                  disabled={!rawCommand.trim()}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                  title="Format with backslashes"
                >
                  <Sparkles className="size-3" />
                  <span className="hidden sm:inline">
                    {language === "vi" ? "Căn dòng" : "Format"}
                  </span>
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handlePaste}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  <span>{language === "vi" ? "Dán" : "Paste"}</span>
                </Button>
              </div>
            </div>

            {/* Editor */}
            <div className="relative min-h-[300px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/70 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <div className="flex h-full size-full">
                {/* Line numbers */}
                <div
                  ref={lineNumbersRef}
                  aria-hidden="true"
                  className="select-none shrink-0 py-3 pl-3 pr-2.5 text-right text-muted-foreground/35 border-r border-border/40 font-mono bg-muted/15 text-xs overflow-hidden"
                >
                  {inputLines.map((num) => (
                    <div key={num} className="leading-relaxed">
                      {num}
                    </div>
                  ))}
                </div>
                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={rawCommand}
                  onChange={(e) => setRawCommand(e.target.value)}
                  onScroll={handleSyncScroll}
                  placeholder={`docker run -d \\
  --name my-app \\
  -p 8080:80 \\
  -v ./data:/app/data \\
  -e NODE_ENV=production \\
  node:20-alpine`}
                  spellCheck={false}
                  className="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none overflow-auto"
                />
              </div>
            </div>

            {/* Quick tips */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-[10px] text-muted-foreground">
              <span className="font-semibold text-foreground/80">
                {language === "vi" ? "Hỗ trợ:" : "Supports:"}
              </span>
              <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono">--name</span>
              <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono">-p / -v / -e</span>
              <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono">--network</span>
              <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono">--restart</span>
              <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono">--memory / --cpus</span>
              <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono">
                {language === "vi" ? "Nhiều lệnh cùng lúc" : "Multi-command"}
              </span>
            </div>
          </div>

          {/* RIGHT: Compose Output */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <ComposeOutputViewer
              yaml={result.yaml}
              servicesCount={result.servicesCount}
              warnings={result.warnings}
              errors={result.errors}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
