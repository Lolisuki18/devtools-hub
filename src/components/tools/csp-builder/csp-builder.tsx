"use client";

import { useState, useMemo } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  Plus,
  X,
  ChevronDown,
  Globe,
  Lock,
  Layers,
  FileCode2,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  DIRECTIVES_METADATA,
  CSP_PRESETS,
  createInitialCspState,
  createEmptyDirectiveSetting,
  buildDirectiveString,
  type CspDirectiveKey,
  type CspState,
  type DirectiveSetting,
  type CspPreset,
} from "@/lib/csp-builder-utils";
import { CspOutputViewer } from "@/components/tools/csp-builder/csp-output-viewer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CspBuilderProps {
  icon: LucideIcon;
}

type DirectiveFilter = "all" | "core" | "resource" | "navigation";

export function CspBuilder({ icon }: CspBuilderProps) {
  const { dict, language } = useLanguage();
  const [state, setState] = useState<CspState>(createInitialCspState());
  const [activeCategory, setActiveCategory] = useState<DirectiveFilter>("all");
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});

  // Preset handler
  const handleApplyPreset = (preset: CspPreset) => {
    setState(preset.buildState());
    toast.success(
      language === "vi"
        ? `Đã áp dụng mẫu "${preset.nameVi}"`
        : `Applied preset "${preset.nameEn}"`
    );
  };

  const handleReset = () => {
    setState(createInitialCspState());
    toast.info(language === "vi" ? "Đã khôi phục cấu hình mặc định" : "Reset to default");
  };

  // Keyword toggle
  const toggleKeyword = (
    key: CspDirectiveKey,
    keyword: keyof Omit<DirectiveSetting, "customDomains">
  ) => {
    setState((prev) => {
      const current = prev.directives[key];
      const nextSetting = { ...current };

      if (keyword === "none") {
        const nextVal = !current.none;
        nextSetting.none = nextVal;
        if (nextVal) {
          // 'none' overrides all other values
          nextSetting.self = false;
          nextSetting.unsafeInline = false;
          nextSetting.unsafeEval = false;
          nextSetting.strictDynamic = false;
          nextSetting.httpsScheme = false;
          nextSetting.dataScheme = false;
          nextSetting.blobScheme = false;
          nextSetting.wildcard = false;
          nextSetting.customDomains = [];
        }
      } else {
        nextSetting.none = false;
        nextSetting[keyword] = !current[keyword];
      }

      return {
        ...prev,
        directives: {
          ...prev.directives,
          [key]: nextSetting,
        },
      };
    });
  };

  // Custom domain handling
  const handleAddCustomDomain = (key: CspDirectiveKey) => {
    const rawVal = customInputs[key]?.trim();
    if (!rawVal) return;

    setState((prev) => {
      const current = prev.directives[key];
      if (current.customDomains.includes(rawVal)) {
        return prev;
      }
      return {
        ...prev,
        directives: {
          ...prev.directives,
          [key]: {
            ...current,
            none: false,
            customDomains: [...current.customDomains, rawVal],
          },
        },
      };
    });

    setCustomInputs((prev) => ({ ...prev, [key]: "" }));
  };

  const handleRemoveCustomDomain = (key: CspDirectiveKey, domainToRemove: string) => {
    setState((prev) => {
      const current = prev.directives[key];
      return {
        ...prev,
        directives: {
          ...prev.directives,
          [key]: {
            ...current,
            customDomains: current.customDomains.filter((d) => d !== domainToRemove),
          },
        },
      };
    });
  };

  const handleClearDirective = (key: CspDirectiveKey) => {
    setState((prev) => ({
      ...prev,
      directives: {
        ...prev.directives,
        [key]: createEmptyDirectiveSetting(),
      },
    }));
  };

  // Filtered directives
  const filteredDirectives = useMemo(() => {
    if (activeCategory === "all") return DIRECTIVES_METADATA;
    return DIRECTIVES_METADATA.filter((d) => d.category === activeCategory);
  }, [activeCategory]);

  // Statistics
  const stats = useMemo(() => {
    let activeDirectivesCount = 0;
    let customDomainsCount = 0;

    for (const meta of DIRECTIVES_METADATA) {
      const s = state.directives[meta.key];
      if (s) {
        if (buildDirectiveString(meta.key, s).length > 0) {
          activeDirectivesCount++;
        }
        customDomainsCount += s.customDomains.length;
      }
    }

    return { activeDirectivesCount, customDomainsCount };
  }, [state]);

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Trình tạo Content Security Policy (CSP Builder)"
          : "Content Security Policy (CSP) Builder"
      }
      description={
        language === "vi"
          ? "Thiết lập các chỉ thị CSP an toàn, ngăn chặn tấn công XSS, Clickjacking và sinh code chuẩn xác cho Next.js, Nginx và Header HTTP."
          : "Visually generate secure Content Security Policy headers without syntax errors. Outputs raw headers, next.config.js, and Nginx formats."
      }
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="csp-builder"
            value={state}
            apply={(s) => {
              const initial = createInitialCspState();
              if (s && typeof s === "object" && Object.keys(initial).every((k) => k in s)) setState(s);
            }}
          />
          {/* Preset templates */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{language === "vi" ? "Cấu hình mẫu" : "Presets"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn mẫu chính sách bảo mật" : "Select CSP Preset"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {CSP_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start gap-1 py-2 cursor-pointer"
                >
                  <span className="font-semibold text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                  <span className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
                    {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Report-Only switch */}
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, reportOnly: !prev.reportOnly }))}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
              state.reportOnly
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-border/70 bg-card text-muted-foreground hover:text-foreground"
            }`}
            title="Content-Security-Policy-Report-Only mode"
          >
            <span className={`size-2 rounded-full ${state.reportOnly ? "bg-amber-500" : "bg-muted-foreground/40"}`} />
            <span>{state.reportOnly ? "Report-Only (Báo cáo)" : "Enforced (Bắt buộc)"}</span>
          </button>

          {/* Reset */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
            title="Reset to default"
          >
            <RotateCcw className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span>
                {stats.activeDirectivesCount} / {DIRECTIVES_METADATA.length}{" "}
                {language === "vi" ? "chỉ thị đang bật" : "active directives"}
              </span>
            </div>
            <span className="text-muted-foreground/40">•</span>
            <span className="font-mono text-muted-foreground text-[11px]">
              {stats.customDomainsCount} {language === "vi" ? "domain tùy chỉnh" : "custom domains"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Status:</span>
            <Badge
              variant="outline"
              className="h-5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            >
              {state.reportOnly ? "CSP Report-Only" : "CSP Enforced"}
            </Badge>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Workspace grid: Left (Config) / Right (Output) */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12 overflow-hidden">
          {/* LEFT: Directives interactive builder (7 cols) */}
          <div className="flex h-full min-h-0 flex-col gap-3 rounded-xl border border-input bg-card/40 p-3.5 shadow-xs overflow-hidden lg:col-span-7">
            {/* Global toggles bar & Category tabs */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
              {/* Category tabs */}
              <div className="flex items-center gap-1">
                {[
                  { id: "all", label: language === "vi" ? "Tất cả" : "All" },
                  { id: "core", label: "Core" },
                  { id: "resource", label: language === "vi" ? "Tài nguyên" : "Resources" },
                  { id: "navigation", label: "Navigation" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id as DirectiveFilter)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      activeCategory === cat.id
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Boolean directives: upgrade-insecure-requests */}
              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-1.5 select-none" title="Force HTTPS">
                  <input
                    type="checkbox"
                    checked={state.upgradeInsecureRequests}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        upgradeInsecureRequests: e.target.checked,
                      }))
                    }
                    className="size-3.5 accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-[11px] font-medium text-foreground">
                    upgrade-insecure-requests
                  </span>
                </label>
              </div>
            </div>

            {/* Scrollable list of directives */}
            <div className="flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
              {filteredDirectives.map((meta) => {
                const setting = state.directives[meta.key];
                const activeStr = buildDirectiveString(meta.key, setting);
                const hasRules = activeStr.length > 0;

                return (
                  <div
                    key={meta.key}
                    className={`rounded-lg border p-3 transition-all ${
                      hasRules
                        ? "border-emerald-500/30 bg-card/80 shadow-2xs"
                        : "border-border/60 bg-muted/20 opacity-80"
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-foreground">
                          {meta.key}
                        </span>
                        {hasRules && (
                          <Badge
                            variant="secondary"
                            className="font-mono text-[9px] px-1.5 py-0 h-4 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-transparent"
                          >
                            active
                          </Badge>
                        )}
                      </div>
                      {hasRules && (
                        <button
                          type="button"
                          onClick={() => handleClearDirective(meta.key)}
                          className="text-[10px] text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                        >
                          {language === "vi" ? "Xóa" : "Clear"}
                        </button>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      {language === "vi" ? meta.descriptionVi : meta.descriptionEn}
                    </p>

                    {/* Keyword Toggles */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {meta.allowedKeywords.map((kw) => {
                        const isChecked = setting[kw];
                        let label: string = kw;
                        if (kw === "self") label = "'self'";
                        else if (kw === "none") label = "'none'";
                        else if (kw === "unsafeInline") label = "'unsafe-inline'";
                        else if (kw === "unsafeEval") label = "'unsafe-eval'";
                        else if (kw === "strictDynamic") label = "'strict-dynamic'";
                        else if (kw === "httpsScheme") label = "https:";
                        else if (kw === "dataScheme") label = "data:";
                        else if (kw === "blobScheme") label = "blob:";
                        else if (kw === "wildcard") label = "*";

                        const isWarningKw = kw === "unsafeEval" || kw === "wildcard";

                        return (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => toggleKeyword(meta.key, kw)}
                            className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold transition-all cursor-pointer border ${
                              isChecked
                                ? isWarningKw
                                  ? "bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300"
                                  : "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                                : "bg-background/60 border-border/70 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Domains Chips & Input */}
                    {!setting.none && (
                      <div className="mt-2.5 space-y-1.5">
                        {setting.customDomains.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {setting.customDomains.map((dom) => (
                              <span
                                key={dom}
                                className="inline-flex items-center gap-1 rounded bg-muted/80 border border-border/80 px-2 py-0.5 font-mono text-[11px] text-foreground"
                              >
                                <span>{dom}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCustomDomain(meta.key, dom)}
                                  className="text-muted-foreground hover:text-destructive cursor-pointer"
                                >
                                  <X className="size-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={customInputs[meta.key] || ""}
                            onChange={(e) =>
                              setCustomInputs((prev) => ({
                                ...prev,
                                [meta.key]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddCustomDomain(meta.key);
                              }
                            }}
                            placeholder={
                              meta.key === "script-src"
                                ? "https://pagead2.googlesyndication.com"
                                : meta.key === "style-src"
                                ? "https://fonts.googleapis.com"
                                : "*.example.com"
                            }
                            className="h-7 flex-1 rounded border border-border/80 bg-background/80 px-2 font-mono text-xs text-foreground placeholder:text-muted-foreground/45 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => handleAddCustomDomain(meta.key)}
                            className="h-7 text-xs gap-1 border-border/80 hover:border-emerald-500/40"
                          >
                            <Plus className="size-3" />
                            <span>{language === "vi" ? "Thêm" : "Add"}</span>
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Output viewer with tabs & audit score (5 cols) */}
          <div className="flex h-full min-h-0 flex-col gap-2 lg:col-span-5">
            <CspOutputViewer state={state} />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
