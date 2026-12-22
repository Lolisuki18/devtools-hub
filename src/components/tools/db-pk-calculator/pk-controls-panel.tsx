"use client";

import { Database,Sliders } from "lucide-react";

import { STRINGS } from "./db-pk-calculator.strings";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { DbEngine } from "@/lib/db-pk-calculator-utils";

const PRESET_ROW_COUNTS = [
  { labelVi: "100K Dòng (Khởi nghiệp)", labelEn: "100K Rows (Startup)", value: 100000 },
  { labelVi: "1 Triệu (Production)", labelEn: "1M Rows (Production)", value: 1000000 },
  { labelVi: "10 Triệu (Scale-up)", labelEn: "10M Rows (Scale-up)", value: 10000000 },
  { labelVi: "50 Triệu (Enterprise)", labelEn: "50M Rows (Enterprise)", value: 50000000 },
];

type StorageMode = "native_binary" | "text_string";

interface PkControlsPanelProps {
  rowCount: number;
  setRowCount: (n: number) => void;
  engine: DbEngine;
  setEngine: (e: DbEngine) => void;
  avgRowPayloadBytes: number;
  setAvgRowPayloadBytes: (n: number) => void;
  secondaryIndexCount: number;
  setSecondaryIndexCount: (n: number) => void;
  storageMode: StorageMode;
  setStorageMode: (m: StorageMode) => void;
  userFillFactor: number;
  setUserFillFactor: (n: number) => void;
  isVi: boolean;
  ui: Record<keyof typeof STRINGS.vi, string>;
}

/** The simulation parameters (row count, engine, storage mode, indexes, payload, fill factor) of the PK calculator. */
export function PkControlsPanel({
  rowCount,
  setRowCount,
  engine,
  setEngine,
  avgRowPayloadBytes,
  setAvgRowPayloadBytes,
  secondaryIndexCount,
  setSecondaryIndexCount,
  storageMode,
  setStorageMode,
  userFillFactor,
  setUserFillFactor,
  isVi,
  ui,
}: PkControlsPanelProps) {
  return (
          <div className="rounded-xl border bg-card p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="size-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  {ui.databaseSimulationParameters}
                </h2>
              </div>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground hidden md:inline">
                  {ui.presets}
                </span>
                {PRESET_ROW_COUNTS.map((p) => (
                  <Button
                    key={p.value}
                    variant={rowCount === p.value ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setRowCount(p.value)}
                    title={isVi ? p.labelVi : p.labelEn}
                    className="h-7 px-2 text-xs font-mono"
                  >
                    {p.labelEn.split(" ")[0]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Row count */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label className="text-foreground">
                    {ui.totalRowCount}
                  </label>
                  <span className="font-mono text-primary font-bold">
                    {rowCount.toLocaleString("en-US")}
                  </span>
                </div>
                <Slider label="Row count"
                  value={rowCount}
                  onValueChange={(val) => setRowCount(val as number)}
                  min={10000}
                  max={50000000}
                  step={50000}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                  <span>10K</span>
                  <span>10M</span>
                  <span>50M</span>
                </div>
              </div>

              {/* Engine Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-foreground">
                  {ui.databaseEngine}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEngine("postgres")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-medium transition-all ${
                      engine === "postgres"
                        ? "border-sky-500 bg-sky-500/10 text-sky-800 dark:text-sky-400 font-semibold"
                        : "border-input bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Database className="size-3.5" />
                    <span>PostgreSQL (8KB)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEngine("mysql_innodb")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-medium transition-all ${
                      engine === "mysql_innodb"
                        ? "border-amber-500 bg-amber-500/10 text-amber-800 dark:text-amber-400 font-semibold"
                        : "border-input bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Database className="size-3.5" />
                    <span>MySQL InnoDB (16KB)</span>
                  </button>
                </div>
              </div>

              {/* Storage Mode */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-foreground">
                  {ui.uuidUlidStorageType}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStorageMode("native_binary")}
                    className={`flex items-center justify-center rounded-lg border p-2 text-xs font-medium transition-all ${
                      storageMode === "native_binary"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-input bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <span>{ui.binary16bNative}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStorageMode("text_string")}
                    className={`flex items-center justify-center rounded-lg border p-2 text-xs font-medium transition-all ${
                      storageMode === "text_string"
                        ? "border-amber-500 bg-amber-500/10 text-amber-800 dark:text-amber-400 font-semibold"
                        : "border-input bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <span>{ui.text36bString}</span>
                  </button>
                </div>
              </div>

              {/* Secondary Indexes Count */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label className="text-foreground">
                    {ui.secondaryIndexesCount}
                  </label>
                  <span className="font-mono text-primary font-bold">
                    {secondaryIndexCount} {ui.indexes}
                  </span>
                </div>
                <Slider label="Secondary index count"
                  value={secondaryIndexCount}
                  onValueChange={(val) => setSecondaryIndexCount(val as number)}
                  min={0}
                  max={10}
                  step={1}
                />
              </div>

              {/* Average Row Payload */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label className="text-foreground">
                    {ui.avgNonPkPayloadBytes}
                  </label>
                  <span className="font-mono text-primary font-bold">
                    {avgRowPayloadBytes} bytes
                  </span>
                </div>
                <Slider label="Average row payload (bytes)"
                  value={avgRowPayloadBytes}
                  onValueChange={(val) => setAvgRowPayloadBytes(val as number)}
                  min={50}
                  max={1000}
                  step={25}
                />
              </div>

              {/* Fill Factor */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label className="text-foreground">
                    {ui.bTreeFillFactor}
                  </label>
                  <span className="font-mono text-primary font-bold">
                    {userFillFactor}%
                  </span>
                </div>
                <Slider label="Fill factor (%)"
                  value={userFillFactor}
                  onValueChange={(val) => setUserFillFactor(val as number)}
                  min={50}
                  max={100}
                  step={5}
                />
              </div>
            </div>
          </div>
  );
}
