import { toolsRegistry } from "@/lib/tools-registry";
import { ToolExplorer } from "@/components/home/tool-explorer";

const stats = [
  { label: "Tools", value: `${toolsRegistry.length}` },
  { label: "Offline-ready", value: "100%" },
  { label: "Type-safe", value: "Strict TS" },
];

export default function Home() {
  return (
    <div className="relative mx-auto flex max-w-5xl flex-col gap-8 p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(600px circle at 20% 0%, var(--primary), transparent 60%)",
          opacity: 0.12,
        }}
      />

      <div className="flex flex-col gap-3 pt-4">
        <h2 className="text-gradient-brand text-4xl font-bold tracking-tight sm:text-5xl">
          devtools-hub
        </h2>
        <p className="max-w-xl text-muted-foreground">
          A centralized collection of utilities for developers. Pick a tool to
          get started&mdash;everything runs locally in your browser.
        </p>
        <div className="flex flex-wrap gap-4 pt-1">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-1.5">
              <span className="text-lg font-semibold text-primary">
                {stat.value}
              </span>
              <span className="text-xs text-muted-foreground">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ToolExplorer />
    </div>
  );
}
