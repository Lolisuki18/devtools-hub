"use client";

import { useMemo } from "react";

import type { SpringConfig } from "@/lib/spring-utils";
import { simulateSpring } from "@/lib/spring-utils";

interface SpringCurveGraphProps {
  config: SpringConfig;
}

const WIDTH = 300;
const HEIGHT = 140;
const PADDING_Y = 14;

export function SpringCurveGraph({ config }: SpringCurveGraphProps) {
  const { path, settleMs, baselineY } = useMemo(() => {
    const samples = simulateSpring(config);
    const maxT = samples[samples.length - 1]?.t || 1;

    const values = samples.map((s) => s.x);
    const maxVal = Math.max(1, ...values);
    const minVal = Math.min(0, ...values);
    const span = Math.max(maxVal - minVal, 0.001);

    const toX = (t: number) => (t / maxT) * WIDTH;
    const toY = (x: number) =>
      HEIGHT - PADDING_Y - ((x - minVal) / span) * (HEIGHT - PADDING_Y * 2);

    const d = samples
      .map((s, i) => `${i === 0 ? "M" : "L"} ${toX(s.t).toFixed(2)} ${toY(s.x).toFixed(2)}`)
      .join(" ");

    return {
      path: d,
      settleMs: Math.round(maxT * 1000),
      baselineY: toY(1),
    };
  }, [config]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-full w-full"
      role="img"
      aria-label="Spring oscillation curve"
    >
      <line
        x1={0}
        x2={WIDTH}
        y1={baselineY}
        y2={baselineY}
        className="stroke-border"
        strokeWidth={1}
        strokeDasharray="4 4"
      />
      <path
        d={path}
        fill="none"
        className="stroke-primary"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x={4} y={HEIGHT - 4} className="fill-muted-foreground" fontSize={9}>
        0ms
      </text>
      <text x={WIDTH - 4} y={HEIGHT - 4} textAnchor="end" className="fill-muted-foreground" fontSize={9}>
        {settleMs}ms
      </text>
    </svg>
  );
}
