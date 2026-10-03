"use client";

import { useMemo, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { Check, Copy, Play, Sparkles, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import hljs from "highlight.js";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/share-button";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/components/language-provider";
import {
  DEFAULT_SPRING,
  generateSpringCode,
  type SpringConfig,
} from "@/lib/spring-utils";
import { SpringCurveGraph } from "@/components/tools/framer-motion-visualizer/spring-curve-graph";

interface FramerMotionVisualizerProps {
  icon: LucideIcon;
}

interface SliderFieldConfig {
  key: keyof SpringConfig;
  label: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
}

export function FramerMotionVisualizer({ icon }: FramerMotionVisualizerProps) {
  const { dict, language } = useLanguage();
  const controls = useAnimationControls();

  const [config, setConfig] = useState<SpringConfig>(DEFAULT_SPRING);
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => generateSpringCode(config), [config]);
  const highlightedCode = useMemo(() => {
    try {
      return hljs.highlight(code, { language: "typescript" }).value;
    } catch {
      return code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
  }, [code]);

  function updateField(key: keyof SpringConfig, value: number) {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  async function play() {
    controls.set({ x: 0 });
    await controls.start({
      x: 200,
      transition: {
        type: "spring",
        stiffness: config.stiffness,
        damping: config.damping,
        mass: config.mass,
        velocity: config.velocity,
      },
    });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  }

  const t = {
    title:
      language === "vi" ? "Trình xem vật lý Spring (Framer Motion)" : "Framer Motion Spring Visualizer",
    description:
      language === "vi"
        ? "Tinh chỉnh stiffness, damping, mass theo thời gian thực và sao chép ngay mã React chính xác."
        : "Tune spring stiffness, damping, and mass in real time and copy the exact React code.",
    physics: language === "vi" ? "Vật lý Spring" : "Spring Physics",
    playground: language === "vi" ? "Khu vực thử nghiệm" : "Playground",
    instruction:
      language === "vi" ? "Nhấn hoặc di chuột vào ô để xem hoạt ảnh" : "Tap or hover the box to animate",
    play: language === "vi" ? "Phát / Phát lại" : "Play / Replay",
    curve: language === "vi" ? "Đường cong dao động" : "Oscillation curve",
    code: language === "vi" ? "Mã React" : "React code",
    copy: language === "vi" ? "Sao chép" : "Copy",
    copied: language === "vi" ? "Đã sao chép!" : "Copied!",
  };

  const fields: SliderFieldConfig[] = [
    { key: "stiffness", label: "Stiffness", min: 0, max: 1000, step: 1, decimals: 0 },
    { key: "damping", label: "Damping", min: 0, max: 100, step: 1, decimals: 0 },
    { key: "mass", label: "Mass", min: 0.1, max: 10, step: 0.1, decimals: 1 },
    { key: "velocity", label: "Velocity", min: -1000, max: 1000, step: 10, decimals: 0 },
  ];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="framer-spring"
            value={config}
            apply={(s) => {
              if (s && typeof s === "object" && (Object.keys(DEFAULT_SPRING) as (keyof SpringConfig)[]).every((k) => typeof s[k] === "number" && Number.isFinite(s[k]))) {
                setConfig({ ...DEFAULT_SPRING, ...s });
              }
            }}
          />
          <Button size="sm" onClick={play} className="gap-1.5">
            <Play className="size-3.5" />
            {t.play}
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">stiffness: {config.stiffness}</span>
          <span className="font-mono">damping: {config.damping}</span>
          <span className="font-mono">mass: {config.mass}</span>
          <span className="font-mono">velocity: {config.velocity}</span>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[280px_1fr] lg:overflow-hidden">
        {/* Physics controls */}
        <div className="flex flex-col gap-5 overflow-y-auto border-b border-border p-4 lg:border-r lg:border-b-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            {t.physics}
          </p>

          {fields.map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-foreground">{field.label}</label>
                <input
                  type="number"
                  value={config[field.key]}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  onChange={(e) => {
                    const raw = Number(e.target.value);
                    if (!Number.isNaN(raw)) {
                      updateField(field.key, Math.min(field.max, Math.max(field.min, raw)));
                    }
                  }}
                  className="h-7 w-16 shrink-0 rounded-md border border-input bg-transparent px-1.5 text-right font-mono text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
                />
              </div>
              <Slider
                value={config[field.key]}
                onValueChange={(value) => updateField(field.key, value as number)}
                min={field.min}
                max={field.max}
                step={field.step}
              />
            </div>
          ))}
        </div>

        {/* Playground + output */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Playground */}
          <div className="flex min-h-[180px] flex-1 flex-col items-center justify-center gap-3 bg-muted/30 p-4">
            <span className="text-xs font-medium text-muted-foreground">{t.instruction}</span>
            <div className="relative h-20 w-full max-w-sm rounded-xl border border-dashed border-border/70">
              <motion.div
                animate={controls}
                initial={{ x: 0 }}
                onClick={play}
                onHoverStart={play}
                className="absolute top-1/2 left-2 flex size-16 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg"
              >
                <Play className="size-6 fill-current" />
              </motion.div>
            </div>
          </div>

          {/* Bottom: graph + code */}
          <div className="grid shrink-0 grid-cols-1 gap-3 border-t border-border p-3 sm:grid-cols-2 sm:p-4">
            <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-card p-2.5">
              <span className="px-1 text-[11px] font-semibold text-muted-foreground">{t.curve}</span>
              <div className="h-[140px]">
                <SpringCurveGraph config={config} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 overflow-hidden rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-2.5 py-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground">{t.code}</span>
                <Button variant="outline" size="xs" onClick={handleCopy} className="h-6 gap-1 text-[11px]">
                  {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                  {copied ? t.copied : t.copy}
                </Button>
              </div>
              <pre className="max-h-[140px] overflow-auto px-2.5 py-2 font-mono text-[11px] leading-relaxed">
                <code className="hljs" dangerouslySetInnerHTML={{ __html: highlightedCode }} />
              </pre>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
