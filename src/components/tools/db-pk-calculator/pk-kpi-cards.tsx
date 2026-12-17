"use client";

import { Cpu, ShieldAlert, Sparkles } from "lucide-react";

import { STRINGS } from "./db-pk-calculator.strings";
import { fmt } from "@/lib/i18n/tool-strings";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { calculateStorage } from "@/lib/db-pk-calculator-utils";

type PkResult = ReturnType<typeof calculateStorage>[number];

interface PkKpiCardsProps {
  bigintResult: PkResult;
  uuidv7Result: PkResult;
  worstCaseResult: PkResult;
  ui: Record<keyof typeof STRINGS.vi, string>;
}

/** The four headline numbers: bigint baseline, UUID v7, UUID v4 as text (worst case) and the RAM needed. */
export function PkKpiCards({ bigintResult, uuidv7Result, worstCaseResult, ui }: PkKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="border bg-card/60 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{ui.bigintBaseline}</span>
            <Badge variant="outline" className="text-[10px]">8 bytes</Badge>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-foreground">
            {bigintResult.totalStorageGb >= 1
              ? `${bigintResult.totalStorageGb} GB`
              : `${bigintResult.totalStorageMb} MB`}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {ui.text100Sequential0PageSplit}
          </p>
        </CardContent>
      </Card>

      <Card className="border border-emerald-500/30 bg-emerald-500/5 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            <span className="flex items-center gap-1">
              <Sparkles className="size-3" />
              <span>{ui.uuidV7Recommended}</span>
            </span>
            <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-[10px]">16 bytes</Badge>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-foreground">
            {uuidv7Result.totalStorageGb >= 1
              ? `${uuidv7Result.totalStorageGb} GB`
              : `${uuidv7Result.totalStorageMb} MB`}
          </div>
          <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
            {fmt(ui.onlyStorageSecure, { sizeRatioVsBigint: Math.round((uuidv7Result.sizeRatioVsBigint - 1) * 100) })}
          </p>
        </CardContent>
      </Card>

      <Card className="border border-rose-500/30 bg-rose-500/5 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-xs text-rose-700 dark:text-rose-400 font-medium">
            <span className="flex items-center gap-1">
              <ShieldAlert className="size-3" />
              <span>{ui.uuidV4TextWorstCase}</span>
            </span>
            <Badge variant="destructive" className="text-[10px]">36 bytes</Badge>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-rose-700 dark:text-rose-400">
            {worstCaseResult.totalStorageGb >= 1
              ? `${worstCaseResult.totalStorageGb} GB`
              : `${worstCaseResult.totalStorageMb} MB`}
          </div>
          <p className="mt-1 text-[11px] text-rose-700 dark:text-rose-400 font-medium">
            {fmt(ui.bloatedXVsBigintBaseline, { sizeRatioVsBigint: worstCaseResult.sizeRatioVsBigint })}
          </p>
        </CardContent>
      </Card>

      <Card className="border bg-card/60 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{ui.ramBufferPoolSet}</span>
            <Cpu className="size-3.5 text-primary" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-foreground">
            ~{uuidv7Result.bufferPoolRamNeededMb} MB
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {ui.neededInRamFor0}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
