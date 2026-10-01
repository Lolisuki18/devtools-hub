"use client";

import React from "react";
import {
  Layers,
  Database,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Cpu,
  ArrowUpRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type PkCalculationResult } from "@/lib/db-pk-calculator-utils";

interface PkComparisonChartProps {
  results: PkCalculationResult[];
  engine: "postgres" | "mysql_innodb";
  isVi: boolean;
}

export function PkComparisonChart({ results, engine, isVi }: PkComparisonChartProps) {
  // Find maximum total storage to compute relative percentages for stacked bars
  const maxStorageMb = Math.max(...results.map((r) => r.totalStorageMb), 1);

  return (
    <div className="flex flex-col gap-5">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-sky-500/80 dark:bg-sky-400" />
            <span className="font-medium text-muted-foreground">
              {isVi ? "Dữ liệu bảng (Heap / Clustered)" : "Table Data (Heap / Clustered)"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-indigo-500/80 dark:bg-indigo-400" />
            <span className="font-medium text-muted-foreground">
              {isVi ? "Chỉ mục Primary Key (B-Tree)" : "Primary Key Index (B-Tree)"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-amber-500/80 dark:bg-amber-400" />
            <span className="font-medium text-muted-foreground">
              {isVi ? "Chỉ mục phụ (Secondary Indexes)" : "Secondary Indexes"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
          <Database className="size-3.5" />
          <span>{engine === "postgres" ? "PostgreSQL (8KB Page)" : "MySQL InnoDB (16KB Page)"}</span>
        </div>
      </div>

      {/* Comparison Stacked Bars */}
      <div className="flex flex-col gap-4">
        {results.map((item) => {
          const tablePercent = (item.tableDataSizeMb / maxStorageMb) * 100;
          const pkPercent = (item.pkIndexSizeMb / maxStorageMb) * 100;
          const secPercent = (item.secondaryIndexesTotalSizeMb / maxStorageMb) * 100;
          const totalWidthPercent = Math.max(8, (item.totalStorageMb / maxStorageMb) * 100);

          const isRandom = !item.pkType.isMonotonic;
          const isBaseline = item.pkType.id === "bigint";
          const isGoldStandard = item.pkType.id === "uuid_v7";

          return (
            <div
              key={item.pkType.id}
              className={`group flex flex-col gap-2 rounded-xl border p-4 transition-all hover:border-primary/50 hover:shadow-sm ${
                isGoldStandard
                  ? "border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/10"
                  : isRandom
                  ? "border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/10"
                  : "bg-card"
              }`}
            >
              {/* Header: Title + Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm sm:text-base text-foreground">
                    {item.pkType.name}
                  </span>
                  {isGoldStandard && (
                    <Badge variant="outline" className="border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px]">
                      {isVi ? "Khuyên dùng (Gold Standard)" : "Recommended (Gold Standard)"}
                    </Badge>
                  )}
                  {isBaseline && (
                    <Badge variant="secondary" className="text-[10px]">
                      {isVi ? "Mốc chuẩn (Baseline)" : "Baseline"}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {/* B-Tree Depth */}
                  <span className="flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                    <Layers className="size-3 text-primary" />
                    <span>{item.pkTreeDepth} {isVi ? "tầng B-Tree" : "B-Tree levels"}</span>
                  </span>

                  {/* Page Split Probability */}
                  {isRandom ? (
                    <span className="flex items-center gap-1 rounded bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 border border-rose-500/20">
                      <AlertTriangle className="size-3" />
                      <span>{isVi ? item.pageSplitsProbability : item.pageSplitsProbabilityEn}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="size-3" />
                      <span>{isVi ? item.pageSplitsProbability : item.pageSplitsProbabilityEn}</span>
                    </span>
                  )}

                  {/* Total Size & Bloat Ratio */}
                  <div className="flex items-baseline gap-1 font-mono font-bold">
                    <span className="text-base text-foreground">
                      {item.totalStorageGb >= 1
                        ? `${item.totalStorageGb} GB`
                        : `${item.totalStorageMb} MB`}
                    </span>
                    {!isBaseline && (
                      <span
                        className={`text-xs ${
                          item.sizeRatioVsBigint > 1.3
                            ? "text-rose-500 font-semibold"
                            : "text-muted-foreground"
                        }`}
                      >
                        ({item.sizeRatioVsBigint}x)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Visual Stacked Bar */}
              <div className="relative h-6 w-full overflow-hidden rounded-md bg-muted/50 p-0.5">
                <div
                  className="flex h-full rounded transition-all duration-300 overflow-hidden"
                  style={{ width: `${totalWidthPercent}%` }}
                >
                  {/* Table Data */}
                  <div
                    style={{ width: `${(tablePercent / (totalWidthPercent || 1)) * 100}%` }}
                    className="h-full bg-sky-500 transition-all hover:opacity-90"
                    title={`${isVi ? "Dữ liệu bảng" : "Table Data"}: ${item.tableDataSizeMb} MB`}
                  />
                  {/* PK Index */}
                  <div
                    style={{ width: `${(pkPercent / (totalWidthPercent || 1)) * 100}%` }}
                    className="h-full bg-indigo-500 transition-all hover:opacity-90"
                    title={`${isVi ? "Chỉ mục Primary Key" : "PK Index"}: ${item.pkIndexSizeMb} MB`}
                  />
                  {/* Secondary Indexes */}
                  <div
                    style={{ width: `${(secPercent / (totalWidthPercent || 1)) * 100}%` }}
                    className="h-full bg-amber-500 transition-all hover:opacity-90"
                    title={`${isVi ? "Chỉ mục phụ" : "Secondary Indexes"}: ${item.secondaryIndexesTotalSizeMb} MB`}
                  />
                </div>
              </div>

              {/* Micro Breakdown Details */}
              <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                <div className="flex flex-col">
                  <span className="text-muted-foreground">
                    {isVi ? "Kích thước Key / Tuple:" : "Key Size / Tuple:"}
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {item.effectiveKeyBytes} bytes ({item.pkType.category === "string" ? "Text" : "Binary"})
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-muted-foreground">
                    {isVi ? "Mật độ lấp đầy Page (Density):" : "Page Fill Density:"}
                  </span>
                  <span className={`font-mono font-medium ${item.pkPageFillRatio < 70 ? "text-amber-500 font-bold" : "text-foreground"}`}>
                    {item.pkPageFillRatio}% {item.pkPageFillRatio < 70 ? (isVi ? "(Lãng phí 35% do Split)" : "(~35% wasted)") : ""}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-muted-foreground">
                    {isVi ? "Index phụ bị phình (Secondary Bloat):" : "Secondary Bloat:"}
                  </span>
                  <span className={`font-mono font-medium ${item.secondaryIndexBloatMultiplier > 1.2 ? "text-rose-500 font-bold" : "text-foreground"}`}>
                    {item.secondaryIndexesTotalSizeMb} MB ({item.secondaryIndexBloatMultiplier}x)
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-muted-foreground">
                    {isVi ? "Nguy cơ Cache Miss (RAM Working Set):" : "Cache Miss Risk (RAM Set):"}
                  </span>
                  <span className="flex items-center gap-1 font-mono font-medium text-foreground">
                    <Cpu className="size-3 text-muted-foreground" />
                    <span>~{item.bufferPoolRamNeededMb} MB</span>
                    <span className="text-[10px] text-muted-foreground">
                      ({isVi ? item.cacheMissRisk.split(" ")[0] : item.cacheMissRiskEn.split(" ")[0]})
                    </span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
