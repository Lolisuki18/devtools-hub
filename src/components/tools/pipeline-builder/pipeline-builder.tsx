"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Eraser, Plus, Save, Trash2, X, type LucideIcon } from "lucide-react";

import { STEP_LABELS, STRINGS } from "./pipeline-builder.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { readPersisted, writePersisted } from "@/lib/persist-state";
import { useCopy } from "@/lib/use-copy";
import {
  cleanSaved,
  MAX_STEPS,
  PIPELINE_PRESETS,
  runPipeline,
  savePipeline,
  type SavedPipeline,
  type StepError,
  type StepId,
} from "@/lib/pipeline-builder-utils";

const SAVED_KEY = "pipeline-builder:saved";

const GROUPS: { key: "groupEncoding" | "groupData" | "groupText"; steps: StepId[] }[] = [
  { key: "groupEncoding", steps: ["base64-decode", "base64-encode", "url-decode", "url-encode", "html-decode", "html-escape", "unicode-unescape"] },
  { key: "groupData", steps: ["json-format", "json-minify", "json-to-yaml", "yaml-to-json", "jwt-header", "jwt-payload"] },
  {
    key: "groupText",
    steps: ["trim", "trim-lines", "remove-empty-lines", "unique-lines", "sort-lines", "reverse-lines", "lowercase", "uppercase", "camel-case", "snake-case", "kebab-case", "slug"],
  },
];

const PRESET_LABEL = { "jwt-payload": "presetJwt", "base64-json": "presetBase64Json", "url-json-yaml": "presetUrlJsonYaml", "clean-list": "presetCleanList" } as const;

interface State {
  input: string;
  steps: StepId[];
}

export function PipelineBuilder({ icon }: { icon: LucideIcon }) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);
  const labels = useToolStrings(STEP_LABELS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const [steps, setSteps] = useState<StepId[]>([]);
  const [saved, setSaved] = useState<SavedPipeline[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    // localStorage exists only in the browser, so the saved pipelines are read after mount.
    const stored = cleanSaved(readPersisted<unknown>(SAVED_KEY));
    const id = setTimeout(() => setSaved(stored), 0);
    return () => clearTimeout(id);
  }, []);

  const run = useMemo(() => runPipeline(input, steps), [input, steps]);
  const state = useMemo<State>(() => ({ input, steps }), [input, steps]);

  const describeError = (error: StepError) => {
    if (error.kind === "base64") return t.errBase64;
    if (error.kind === "url") return t.errUrl;
    if (error.kind === "jwt") return t.errJwt;
    return localizeError(error.message, language);
  };

  const move = (index: number, by: -1 | 1) =>
    setSteps((list) => {
      const target = index + by;
      if (target < 0 || target >= list.length) return list;
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const persistSaved = (next: SavedPipeline[]) => {
    setSaved(next);
    writePersisted(SAVED_KEY, next);
  };

  const canAdd = steps.length < MAX_STEPS;
  const labelOf = (id: StepId) => labels[id];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="pipeline-builder"
            value={state}
            apply={(s) => {
              setInput(s.input);
              setSteps(s.steps);
            }}
            onHandoff={(text) => setInput(text)}
          />
          <Button variant="outline" size="sm" onClick={() => copy(run.output)} disabled={!run.output} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.copy}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setInput("");
              setSteps([]);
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
          <span>{fmt(t.stepsCount, { n: steps.length })}</span>
          <span>{fmt(t.chars, { n: input.length })}</span>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2 lg:overflow-hidden">
        <div className="flex min-h-0 flex-col gap-4 lg:overflow-y-auto">
          <section className="flex min-h-[180px] flex-1 flex-col gap-2">
            <label htmlFor="pipeline-input" className="text-xs font-semibold text-foreground">
              {t.input}
            </label>
            <textarea
              id="pipeline-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </section>
          <section className="flex min-h-[160px] flex-1 flex-col gap-2" aria-labelledby="pipeline-output-title">
            <h3 id="pipeline-output-title" className="text-xs font-semibold text-foreground">
              {t.output}
            </h3>
            <pre
              tabIndex={0}
              data-testid="pipeline-output"
              className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs"
            >
              {run.failedAt === null ? run.output : ""}
            </pre>
          </section>
        </div>

        <div className="flex min-h-0 flex-col gap-4 lg:overflow-y-auto lg:pr-1">
          <section aria-labelledby="pipeline-presets-title" className="space-y-2">
            <h3 id="pipeline-presets-title" className="text-xs font-semibold text-foreground">
              {t.presets}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {PIPELINE_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => {
                    setSteps(preset.steps);
                    if (!input.trim()) setInput(preset.example);
                  }}
                >
                  {t[PRESET_LABEL[preset.id as keyof typeof PRESET_LABEL]]}
                </Button>
              ))}
            </div>
          </section>

          <section aria-labelledby="pipeline-steps-title" className="space-y-2">
            <h3 id="pipeline-steps-title" className="text-xs font-semibold text-foreground">
              {t.steps}
            </h3>
            {steps.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">{t.noSteps}</p>
            ) : (
              <ol className="space-y-2">
                {steps.map((step, index) => {
                  const result = run.results[index];
                  const skipped = !result;
                  return (
                    <li key={`${step}-${index}`} className="rounded-lg border border-border/80 bg-card p-2.5" data-testid="pipeline-step">
                      <div className="flex items-center gap-1.5">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-bold text-white">{index + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-xs font-semibold">{labelOf(step)}</span>
                        <Button variant="ghost" size="icon-xs" aria-label={`${t.moveUp}: ${labelOf(step)}`} disabled={index === 0} onClick={() => move(index, -1)}>
                          <ArrowUp className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" aria-label={`${t.moveDown}: ${labelOf(step)}`} disabled={index === steps.length - 1} onClick={() => move(index, 1)}>
                          <ArrowDown className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" aria-label={`${t.remove}: ${labelOf(step)}`} onClick={() => setSteps((list) => list.filter((_, i) => i !== index))}>
                          <X className="size-3.5" />
                        </Button>
                      </div>
                      {skipped ? (
                        <p className="mt-1.5 text-[11px] text-muted-foreground">{t.skipped}</p>
                      ) : result.ok ? (
                        <pre
                          tabIndex={0}
                          aria-label={fmt(t.stepOutput, { n: index + 1 })}
                          className="mt-1.5 max-h-28 overflow-auto whitespace-pre-wrap break-all rounded-md bg-muted/30 p-2 font-mono text-[11px]"
                        >
                          {result.output}
                        </pre>
                      ) : (
                        <p role="alert" className="mt-1.5 text-[11px] font-medium text-destructive">
                          {fmt(t.failed, { n: index + 1, message: describeError(result.error) })}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="flex items-center gap-2">
              <label htmlFor="pipeline-add" className="sr-only">
                {t.addStep}
              </label>
              <select
                id="pipeline-add"
                value=""
                disabled={!canAdd}
                onChange={(e) => {
                  const id = e.target.value as StepId;
                  if (id) setSteps((list) => (list.length < MAX_STEPS ? [...list, id] : list));
                }}
                className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs"
              >
                <option value="">{canAdd ? t.addPlaceholder : fmt(t.stepLimit, { max: MAX_STEPS })}</option>
                {GROUPS.map((group) => (
                  <optgroup key={group.key} label={t[group.key]}>
                    {group.steps.map((id) => (
                      <option key={id} value={id}>
                        {labelOf(id)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </div>
          </section>

          <section aria-labelledby="pipeline-saved-title" className="space-y-2">
            <h3 id="pipeline-saved-title" className="text-xs font-semibold text-foreground">
              {t.saved}
            </h3>
            <p className="text-[11px] text-muted-foreground">{t.savedHint}</p>
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || steps.length === 0) return;
                persistSaved(savePipeline(saved, name, steps));
                setName("");
              }}
            >
              <label htmlFor="pipeline-name" className="sr-only">
                {t.saveName}
              </label>
              <input
                id="pipeline-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                placeholder={t.saveName}
                className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs"
              />
              <Button type="submit" variant="outline" size="sm" className="gap-1.5" disabled={!name.trim() || steps.length === 0}>
                <Save className="size-3.5" />
                {t.save}
              </Button>
            </form>
            {saved.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t.savedEmpty}</p>
            ) : (
              <ul className="space-y-1.5">
                {saved.map((p) => (
                  <li key={p.name} className="flex items-center gap-2 rounded-md border border-border/70 px-2 py-1.5 text-xs">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="block truncate text-[10px] text-muted-foreground">{p.steps.map(labelOf).join(" → ")}</span>
                    </span>
                    <Button variant="outline" size="sm" className="h-6 text-[11px]" onClick={() => setSteps(p.steps)}>
                      {t.load}
                    </Button>
                    <Button variant="ghost" size="icon-xs" aria-label={`${t.delete}: ${p.name}`} onClick={() => persistSaved(saved.filter((x) => x.name !== p.name))}>
                      <Trash2 className="size-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
