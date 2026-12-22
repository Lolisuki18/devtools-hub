"use client";

import { Check } from "lucide-react";
import {
  type JsonToCodeOptions,
  type TargetLanguageId,
} from "@/lib/json-to-code-utils";
import { cn } from "@/lib/utils";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { STRINGS } from "./converter-options.strings";

interface ConverterOptionsProps {
  options: JsonToCodeOptions;
  onChange: (options: JsonToCodeOptions) => void;
  /** The JSON has keys that camelCase naming rewrites (order_id, user-name, OrderId, userID). */
  hasRenamedKeys: boolean;
}

const LANGUAGES: {
  id: TargetLanguageId;
  name: string;
  badge: string;
}[] = [
  { id: "typescript", name: "TypeScript", badge: "TS" },
  { id: "csharp", name: "C#", badge: ".NET" },
  { id: "java", name: "Java", badge: "POJO" },
  { id: "dart", name: "Dart", badge: "Flutter" },
];

export function ConverterOptions({ options, onChange, hasRenamedKeys }: ConverterOptionsProps) {
  const ui = useToolStrings(STRINGS);
  const currentLang = options.targetLanguage;

  const handleSelectLang = (id: TargetLanguageId) => {
    onChange({
      ...options,
      targetLanguage: id,
    });
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-input bg-card/60 p-2.5 shadow-xs shrink-0">
      {/* Top Main Language Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/50 p-1 text-xs shadow-2xs">
          {LANGUAGES.map((lang) => {
            const isActive = currentLang === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => handleSelectLang(lang.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
                  isActive
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <span>{lang.name}</span>
                <span
                  className={cn(
                    "text-[10px] font-mono px-1 py-0.2 rounded font-normal",
                    isActive
                      ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {lang.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Language-Specific Options Toolbar */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1 border-t border-border/40 flex-wrap">
        {/* TypeScript Options */}
        {currentLang === "typescript" && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-foreground">{ui.declaration}</span>
              <div className="inline-flex rounded-md border border-border/70 bg-background/80 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      typescript: { ...options.typescript, useTypeAlias: false },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    !options.typescript.useTypeAlias
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  interface
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      typescript: { ...options.typescript, useTypeAlias: true },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    options.typescript.useTypeAlias
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  type
                </button>
              </div>
            </div>

            <span className="text-border">•</span>

            <label className="flex items-center gap-1.5 select-none cursor-pointer hover:text-foreground">
              <input
                type="checkbox"
                checked={options.typescript.allOptional}
                onChange={(e) =>
                  onChange({
                    ...options,
                    typescript: { ...options.typescript, allOptional: e.target.checked },
                  })
                }
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span className="text-[11px]">{ui.optionalAll}</span>
            </label>

            <span className="text-border">•</span>

            <label className="flex items-center gap-1.5 select-none cursor-pointer hover:text-foreground">
              <input
                type="checkbox"
                checked={options.typescript.camelCaseProperties}
                onChange={(e) =>
                  onChange({
                    ...options,
                    typescript: { ...options.typescript, camelCaseProperties: e.target.checked },
                  })
                }
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span className="text-[11px]">{ui.camelCase}</span>
            </label>
          </>
        )}

        {/* C# Options */}
        {currentLang === "csharp" && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-foreground">{ui.structure}</span>
              <div className="inline-flex rounded-md border border-border/70 bg-background/80 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      csharp: { ...options.csharp, type: "class" },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    options.csharp.type === "class"
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  class
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      csharp: { ...options.csharp, type: "record" },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    options.csharp.type === "record"
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  record (C# 9+)
                </button>
              </div>
            </div>

            <span className="text-border">•</span>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px]">Namespace:</span>
              <input
                type="text"
                value={options.csharp.namespace}
                onChange={(e) =>
                  onChange({
                    ...options,
                    csharp: { ...options.csharp, namespace: e.target.value },
                  })
                }
                placeholder="Verdbench.Models"
                className="h-6 w-32 rounded border border-input bg-background/80 px-2 font-mono text-[11px] text-foreground outline-none focus:border-emerald-500/60"
              />
            </div>

            <span className="text-border">•</span>

            <label className="flex items-center gap-1.5 select-none cursor-pointer hover:text-foreground">
              <input
                type="checkbox"
                checked={options.csharp.pascalCaseProperties}
                onChange={(e) =>
                  onChange({
                    ...options,
                    csharp: { ...options.csharp, pascalCaseProperties: e.target.checked },
                  })
                }
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span className="text-[11px]">{ui.pascalCase}</span>
            </label>
          </>
        )}

        {/* Java Options */}
        {currentLang === "java" && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-foreground">{ui.declaration}</span>
              <div className="inline-flex rounded-md border border-border/70 bg-background/80 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      java: { ...options.java, useLombok: true },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    options.java.useLombok
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Lombok @Data
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      java: { ...options.java, useLombok: false },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    !options.java.useLombok
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Getters / Setters
                </button>
              </div>
            </div>

            <span className="text-border">•</span>

            <label className="flex items-center gap-1.5 select-none cursor-pointer hover:text-foreground">
              <input
                type="checkbox"
                checked={!options.java.justTypes}
                onChange={(e) =>
                  onChange({
                    ...options,
                    java: { ...options.java, justTypes: !e.target.checked },
                  })
                }
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span className="text-[11px]">{ui.jackson}</span>
            </label>

            <span className="text-border">•</span>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px]">Package:</span>
              <input
                type="text"
                value={options.java.package}
                onChange={(e) =>
                  onChange({
                    ...options,
                    java: { ...options.java, package: e.target.value },
                  })
                }
                placeholder="com.verdbench.models"
                className="h-6 w-32 rounded border border-input bg-background/80 px-2 font-mono text-[11px] text-foreground outline-none focus:border-emerald-500/60"
              />
            </div>
          </>
        )}

        {/* Dart Options */}
        {currentLang === "dart" && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-foreground">Serialization:</span>
              <div className="inline-flex rounded-md border border-border/70 bg-background/80 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      dart: { ...options.dart, justTypes: false },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    !options.dart.justTypes
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  fromJson / toJson
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...options,
                      dart: { ...options.dart, justTypes: true },
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[11px] font-mono transition-colors",
                    options.dart.justTypes
                      ? "bg-muted font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {ui.plainClass}
                </button>
              </div>
            </div>

            <span className="text-border">•</span>

            <span className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
              <Check className="size-3" />
              <span>{ui.nullSafety}</span>
            </span>
          </>
        )}
      </div>

      {currentLang === "typescript" && options.typescript.camelCaseProperties && hasRenamedKeys && (
        <p className="px-1 text-[11px] text-amber-800 dark:text-amber-300">{ui.camelCaseHint}</p>
      )}
    </div>
  );
}
