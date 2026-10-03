"use client";

import { useState,useMemo } from "react";
import {
Database,
Layers,Cpu,
BarChart3,
Table as TableIcon,
Lightbulb,
RotateCcw,
Sparkles,ShieldAlert,Sliders,
type LucideIcon
} from "lucide-react";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card,CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/components/language-provider";
import {
calculateStorage,
type DbEngine,
type CalculationInput,
} from "@/lib/db-pk-calculator-utils";
import { PkComparisonChart } from "./pk-comparison-chart";
import { PkRecommendationCard } from "./pk-recommendation-card";

interface DbPkCalculatorProps {
  icon?: LucideIcon;
}

const PRESET_ROW_COUNTS = [
  { labelVi: "100K Dòng (Khởi nghiệp)", labelEn: "100K Rows (Startup)", value: 100000 },
  { labelVi: "1 Triệu (Production)", labelEn: "1M Rows (Production)", value: 1000000 },
  { labelVi: "10 Triệu (Scale-up)", labelEn: "10M Rows (Scale-up)", value: 10000000 },
  { labelVi: "50 Triệu (Enterprise)", labelEn: "50M Rows (Enterprise)", value: 50000000 },
];

export function DbPkCalculator({ icon: Icon = Database }: DbPkCalculatorProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";

  // Calculator Configuration State
  const [rowCount, setRowCount] = useState<number>(1000000); // 1 Million default
  const [engine, setEngine] = useState<DbEngine>("postgres");
  const [avgRowPayloadBytes, setAvgRowPayloadBytes] = useState<number>(150); // non-PK columns
  const [secondaryIndexCount, setSecondaryIndexCount] = useState<number>(3); // e.g. email, status, created_at
  const [avgSecondaryKeyBytes, setAvgSecondaryKeyBytes] = useState<number>(16);
  const [storageMode, setStorageMode] = useState<"native_binary" | "text_string">("native_binary");
  const [userFillFactor, setUserFillFactor] = useState<number>(90); // 90% default
  const [activeTab, setActiveTab] = useState<"chart" | "table" | "recommendation">("chart");

  // Reset to defaults
  const handleReset = () => {
    setRowCount(1000000);
    setEngine("postgres");
    setAvgRowPayloadBytes(150);
    setSecondaryIndexCount(3);
    setAvgSecondaryKeyBytes(16);
    setStorageMode("native_binary");
    setUserFillFactor(90);
  };

  // Run deterministic client-side calculation
  const calculationResults = useMemo(() => {
    const input: CalculationInput = {
      rowCount,
      engine,
      avgRowPayloadBytes,
      secondaryIndexCount,
      avgSecondaryKeyBytes,
      storageMode,
      userFillFactor,
    };
    return calculateStorage(input);
  }, [
    rowCount,
    engine,
    avgRowPayloadBytes,
    secondaryIndexCount,
    avgSecondaryKeyBytes,
    storageMode,
    userFillFactor,
  ]);

  const bigintResult = calculationResults.find((r) => r.pkType.id === "bigint")!;
  const uuidv7Result = calculationResults.find((r) => r.pkType.id === "uuid_v7")!;
  const worstCaseResult = calculationResults.find((r) => r.pkType.id === "uuid_v4_text")!;

  return (
    <ToolLayout
      title={
        isVi
          ? "Máy tính Dung lượng Primary Key & Chỉ mục B-Tree"
          : "Primary Key & B-Tree Storage Calculator"
      }
      description={
        isVi
          ? "Mô hình hóa dung lượng lưu trữ, độ sâu B-Tree và phân mảnh Page Split giữa BIGINT, UUID v7, ULID và UUID v4"
          : "Model storage footprint, B-Tree depth, and page split fragmentation across BIGINT, UUID v7, ULID, and UUID v4"
      }
      icon={Icon}
      actions={
        <>
          <ShareButton persistKey="db-pk-calculator"
            value={{ rowCount, engine, avgRowPayloadBytes, secondaryIndexCount, avgSecondaryKeyBytes, storageMode, userFillFactor }}
            apply={(s) => {
              const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
              if (num(s?.rowCount)) setRowCount(s.rowCount);
              if (s?.engine === "postgres" || s?.engine === "mysql_innodb") setEngine(s.engine);
              if (num(s?.avgRowPayloadBytes)) setAvgRowPayloadBytes(s.avgRowPayloadBytes);
              if (num(s?.secondaryIndexCount)) setSecondaryIndexCount(s.secondaryIndexCount);
              if (num(s?.avgSecondaryKeyBytes)) setAvgSecondaryKeyBytes(s.avgSecondaryKeyBytes);
              if (s?.storageMode === "native_binary" || s?.storageMode === "text_string") setStorageMode(s.storageMode);
              if (num(s?.userFillFactor)) setUserFillFactor(s.userFillFactor);
            }}
          />
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            <span>{isVi ? "Mặc định" : "Reset"}</span>
          </Button>
        </div>
        </>
      }
      statusBar={
        <>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <Layers className="size-3 text-primary" />
            <span>{rowCount.toLocaleString("en-US")} {isVi ? "dòng" : "rows"}</span>
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="flex items-center gap-1.5">
            <Database className="size-3 text-sky-700 dark:text-sky-400" />
            <span>{engine === "postgres" ? "PostgreSQL (8KB)" : "MySQL InnoDB (16KB Clustered)"}</span>
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
            <span>UUID v7: {uuidv7Result.totalStorageGb >= 1 ? `${uuidv7Result.totalStorageGb} GB` : `${uuidv7Result.totalStorageMb} MB`}</span>
          </span>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6">
          {/* Quick Metric KPI Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border bg-card/60 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{isVi ? "BIGINT (Nhỏ nhất)" : "BIGINT (Baseline)"}</span>
                  <Badge variant="outline" className="text-[10px]">8 bytes</Badge>
                </div>
                <div className="mt-2 text-2xl font-bold font-mono text-foreground">
                  {bigintResult.totalStorageGb >= 1
                    ? `${bigintResult.totalStorageGb} GB`
                    : `${bigintResult.totalStorageMb} MB`}
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {isVi ? "100% tuần tự, 0% phân mảnh" : "100% sequential, 0% page split"}
                </p>
              </CardContent>
            </Card>

            <Card className="border border-emerald-500/30 bg-emerald-500/5 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  <span className="flex items-center gap-1">
                    <Sparkles className="size-3" />
                    <span>{isVi ? "UUID v7 (Khuyên dùng)" : "UUID v7 (Recommended)"}</span>
                  </span>
                  <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-[10px]">16 bytes</Badge>
                </div>
                <div className="mt-2 text-2xl font-bold font-mono text-foreground">
                  {uuidv7Result.totalStorageGb >= 1
                    ? `${uuidv7Result.totalStorageGb} GB`
                    : `${uuidv7Result.totalStorageMb} MB`}
                </div>
                <p className="mt-1 text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
                  {isVi ? `Chỉ +${Math.round((uuidv7Result.sizeRatioVsBigint - 1) * 100)}% dung lượng, không rò rỉ ID` : `Only +${Math.round((uuidv7Result.sizeRatioVsBigint - 1) * 100)}% storage, secure`}
                </p>
              </CardContent>
            </Card>

            <Card className="border border-rose-500/30 bg-rose-500/5 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-rose-700 dark:text-rose-400 font-medium">
                  <span className="flex items-center gap-1">
                    <ShieldAlert className="size-3" />
                    <span>{isVi ? "UUID v4 Text (Tồi tệ nhất)" : "UUID v4 Text (Worst-case)"}</span>
                  </span>
                  <Badge variant="destructive" className="text-[10px]">36 bytes</Badge>
                </div>
                <div className="mt-2 text-2xl font-bold font-mono text-rose-700 dark:text-rose-400">
                  {worstCaseResult.totalStorageGb >= 1
                    ? `${worstCaseResult.totalStorageGb} GB`
                    : `${worstCaseResult.totalStorageMb} MB`}
                </div>
                <p className="mt-1 text-[11px] text-rose-700 dark:text-rose-400 font-medium">
                  {isVi
                    ? `Phình gấp ${worstCaseResult.sizeRatioVsBigint}x lần so với BIGINT`
                    : `Bloated ${worstCaseResult.sizeRatioVsBigint}x vs BIGINT baseline`}
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card/60 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{isVi ? "Working Set RAM ước tính" : "RAM Buffer Pool Set"}</span>
                  <Cpu className="size-3.5 text-primary" />
                </div>
                <div className="mt-2 text-2xl font-bold font-mono text-foreground">
                  ~{uuidv7Result.bufferPoolRamNeededMb} MB
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {isVi ? "Cần thiết để giữ Index & Hot Data trong RAM" : "Needed in RAM for 0-disk latency"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Controls Panel */}
          <div className="rounded-xl border bg-card p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="size-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  {isVi ? "Tham số Cấu hình Cơ sở Dữ liệu" : "Database Simulation Parameters"}
                </h2>
              </div>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground hidden md:inline">
                  {isVi ? "Mẫu nhanh:" : "Presets:"}
                </span>
                {PRESET_ROW_COUNTS.map((p) => (
                  <Button
                    key={p.value}
                    variant={rowCount === p.value ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setRowCount(p.value)}
                    className="h-7 px-2 text-xs font-mono"
                  >
                    {isVi ? p.labelVi.split(" ")[0] : p.labelEn.split(" ")[0]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Row count */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label className="text-foreground">
                    {isVi ? "Số lượng dòng (Row Count)" : "Total Row Count"}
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
                  {isVi ? "Hệ quản trị CSDL (Engine)" : "Database Engine"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEngine("postgres")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-medium transition-all ${
                      engine === "postgres"
                        ? "border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-400 font-semibold"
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
                        ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-semibold"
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
                  {isVi ? "Định dạng lưu UUID / ULID" : "UUID / ULID Storage Type"}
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
                    <span>{isVi ? "Binary (16B / Native)" : "Binary (16B / Native)"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStorageMode("text_string")}
                    className={`flex items-center justify-center rounded-lg border p-2 text-xs font-medium transition-all ${
                      storageMode === "text_string"
                        ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-semibold"
                        : "border-input bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <span>{isVi ? "Chuỗi Text (36B String)" : "Text (36B String)"}</span>
                  </button>
                </div>
              </div>

              {/* Secondary Indexes Count */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label className="text-foreground">
                    {isVi ? "Số chỉ mục phụ (Secondary Indexes)" : "Secondary Indexes Count"}
                  </label>
                  <span className="font-mono text-primary font-bold">
                    {secondaryIndexCount} {isVi ? "chỉ mục" : "indexes"}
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
                    {isVi ? "Kích thước payload dòng (Bytes)" : "Avg Non-PK Payload (Bytes)"}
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
                    {isVi ? "Hệ số lấp đầy trang (Fill Factor)" : "B-Tree Fill Factor"}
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

          {/* Main Visual Tabs */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b pb-2">
              <div className="flex rounded-lg border bg-muted/30 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("chart")}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "chart"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <BarChart3 className="size-3.5" />
                  <span>{isVi ? "Biểu đồ So sánh Dung lượng" : "Storage Visual Chart"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("table")}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "table"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <TableIcon className="size-3.5" />
                  <span>{isVi ? "Bảng Thông số Chi tiết" : "Detailed Metrics Table"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("recommendation")}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "recommendation"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Lightbulb className="size-3.5" />
                  <span>{isVi ? "Khuyến nghị Kiến trúc" : "Architect Insights"}</span>
                </button>
              </div>
            </div>

            {/* TAB 1: Visual Comparison Bar Chart */}
            {activeTab === "chart" && (
              <Card className="p-4 sm:p-5">
                <PkComparisonChart
                  results={calculationResults}
                  engine={engine}
                  isVi={isVi}
                />
              </Card>
            )}

            {/* TAB 2: Detailed Metrics Table */}
            {activeTab === "table" && (
              <div className="overflow-x-auto rounded-xl border bg-card p-4">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b text-muted-foreground">
                      <th className="pb-3 font-semibold">{isVi ? "Loại Khóa Chính" : "Primary Key Type"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Bytes / Tuple" : "Key Bytes"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Độ sâu B-Tree" : "Tree Depth"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Mật độ Page" : "Page Density"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Chỉ mục PK" : "PK Index Size"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Chỉ mục Phụ" : "Secondary Indexes"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Tổng Dung lượng" : "Total Size"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Tỷ lệ vs BIGINT" : "Bloat Multiplier"}</th>
                      <th className="pb-3 font-semibold">{isVi ? "Nguy cơ Page Split" : "Page Split Risk"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-foreground">
                    {calculationResults.map((row) => (
                      <tr
                        key={row.pkType.id}
                        className={
                          row.pkType.id === "uuid_v7"
                            ? "bg-emerald-500/5 font-medium"
                            : !row.pkType.isMonotonic
                            ? "bg-rose-500/5"
                            : ""
                        }
                      >
                        <td className="py-3 font-semibold">
                          <div className="flex items-center gap-1.5">
                            <span>{row.pkType.name}</span>
                            {row.pkType.id === "uuid_v7" && (
                              <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-[10px]">
                                {isVi ? "Tối ưu" : "Best"}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3 font-mono">{row.effectiveKeyBytes} B</td>
                        <td className="py-3 font-mono">{row.pkTreeDepth} levels</td>
                        <td className="py-3 font-mono">{row.pkPageFillRatio}%</td>
                        <td className="py-3 font-mono">{row.pkIndexSizeMb} MB</td>
                        <td className="py-3 font-mono">{row.secondaryIndexesTotalSizeMb} MB</td>
                        <td className="py-3 font-mono font-bold text-sm">
                          {row.totalStorageGb >= 1 ? `${row.totalStorageGb} GB` : `${row.totalStorageMb} MB`}
                        </td>
                        <td className="py-3 font-mono font-semibold">
                          {row.sizeRatioVsBigint === 1 ? (
                            <span className="text-muted-foreground">1.0x (Gốc)</span>
                          ) : (
                            <span className={row.sizeRatioVsBigint > 1.3 ? "text-rose-700 dark:text-rose-400" : "text-amber-700 dark:text-amber-400"}>
                              {row.sizeRatioVsBigint}x
                            </span>
                          )}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${
                              row.pkType.isMonotonic
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                            }`}
                          >
                            {isVi ? row.pageSplitsProbability : row.pageSplitsProbabilityEn}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: Recommendations */}
            {activeTab === "recommendation" && (
              <PkRecommendationCard engine={engine} isVi={isVi} />
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
