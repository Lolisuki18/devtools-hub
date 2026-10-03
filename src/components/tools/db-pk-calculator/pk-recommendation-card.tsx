"use client";

import {
Sparkles,
AlertOctagon,
ShieldCheck,
Server,
Zap,Database
} from "lucide-react";
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PkRecommendationCardProps {
  engine: "postgres" | "mysql_innodb";
  isVi: boolean;
}

export function PkRecommendationCard({ engine, isVi }: PkRecommendationCardProps) {
  const isPostgres = engine === "postgres";

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Gold Standard Card */}
      <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                <Sparkles className="size-4" />
              </div>
              <CardTitle className="text-base font-bold text-foreground">
                {isVi
                  ? "Khuyến nghị Kiến trúc: Tại sao UUID v7 là Chuẩn mực Vàng?"
                  : "Architectural Recommendation: Why UUID v7 is the Gold Standard"}
              </CardTitle>
            </div>
            <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-xs">RFC 9562 (2024)</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Zap className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>{isVi ? "Sắp xếp theo thời gian" : "Time-Locality (Monotonic)"}</span>
              </div>
              <p className="text-xs">
                {isVi
                  ? "48 bit đầu tiên là Unix Timestamp (miligiây). Bản ghi mới luôn được ghi vào lá B-Tree bên phải nhất, triệt tiêu Page Splitting và tối ưu Buffer Pool Cache."
                  : "The first 48 bits encode Unix millisecond timestamp. New records append to the rightmost B-Tree leaf page, eliminating page splits and keeping RAM cache hit rate high."}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <ShieldCheck className="size-4 text-sky-700 dark:text-sky-400" />
                <span>{isVi ? "Chống tấn công Enumeration" : "Enumeration Attack Immune"}</span>
              </div>
              <p className="text-xs">
                {isVi
                  ? "Với BIGINT 1, 2, 3..., đối thủ dễ dàng cào dữ liệu qua /users/1, đoán số lượng đơn hàng (German Tank Problem). UUID v7 có 74-bit entropy ngẫu nhiên bảo vệ an toàn."
                  : "With BIGINT 1, 2, 3..., attackers easily scrape /orders/123 and deduce revenue (German Tank Problem). UUID v7 carries 74-bit entropy to prevent enumeration."}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Server className="size-4 text-indigo-700 dark:text-indigo-400" />
                <span>{isVi ? "Phân tán không cần Lock" : "Zero-Lock Distributed Gen"}</span>
              </div>
              <p className="text-xs">
                {isVi
                  ? "Tạo ID trực tiếp ở Client, Web App, Worker độc lập mà không cần roundtrip DB hay duy trì máy chủ sinh ID phức tạp (như Twitter Snowflake)."
                  : "Generate unique IDs directly in web workers or distributed microservices without waiting for database sequence locks or roundtrips."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Engine Specific Warning Card */}
      <Card className={isPostgres ? "border-sky-500/30 bg-sky-500/5" : "border-rose-500/30 bg-rose-500/5"}>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className={`flex size-7 items-center justify-center rounded-md ${isPostgres ? "bg-sky-500/20 text-sky-700 dark:text-sky-400" : "bg-rose-500/20 text-rose-700 dark:text-rose-400"}`}>
              {isPostgres ? <Database className="size-4" /> : <AlertOctagon className="size-4" />}
            </div>
            <CardTitle className="text-sm font-semibold text-foreground">
              {isPostgres
                ? (isVi ? "Cơ chế Lưu trữ PostgreSQL: Heap Table + B-Tree độc lập" : "PostgreSQL Storage: Heap Table + Standalone B-Tree")
                : (isVi ? "Cạm bẫy Clustered Index trong MySQL InnoDB: Cực kỳ nguy hiểm với UUID v4!" : "The MySQL InnoDB Clustered Index Trap: Severe Bloat with UUID v4!")}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground leading-relaxed">
          {isPostgres ? (
            <p>
              {isVi
                ? "Trong PostgreSQL, bảng dữ liệu là dạng Heap (Append-only/unordered) và các Secondary Index chỉ lưu con trỏ vật lý CTID (6 bytes: block + offset). Kích thước Primary Key không làm phình các Secondary Index. Tuy nhiên, việc dùng UUID v4 ngẫu nhiên vẫn làm nát chỉ mục Primary Key do Page Split liên tục (giảm mật độ trang xuống 65%) và làm rớt dữ liệu ra khỏi Shared Buffers."
                : "In PostgreSQL, tables are Heap-organized and secondary indexes only store a 6-byte CTID pointer (block, offset). Primary Key width does not directly inflate secondary indexes. However, random UUID v4 still fractures the primary index via non-stop page splitting (dropping page density to ~65%) and causes cache evictions in Shared Buffers."}
            </p>
          ) : (
            <p>
              {isVi
                ? "Trong MySQL InnoDB, bảng chính là một Clustered Index (Index-Organized Table) sắp xếp theo Primary Key. MỌI Secondary Index đều bắt buộc phải lưu kèm một bản sao của Primary Key ở lá để tìm kiếm (thay vì con trỏ dòng). Nếu bạn dùng UUID v4 dạng chuỗi CHAR(36), mỗi chỉ mục phụ sẽ bị phình thêm 36 bytes/dòng! Bảng có 5 chỉ mục phụ với 10 triệu dòng sẽ lãng phí hơn 1.8 GB chỉ để lưu các chuỗi UUID lặp lại!"
                : "In MySQL InnoDB, the table IS the Clustered Index organized by Primary Key. EVERY secondary index leaf page must store a full copy of the Primary Key to resolve rows. If you use UUID v4 as CHAR(36), every secondary index balloons by 36 bytes per row! A table with 5 secondary indexes and 10M rows wastes over 1.8 GB just storing duplicated UUID strings!"}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Decision Matrix Table */}
      <div className="overflow-x-auto rounded-xl border bg-card p-3">
        <div className="text-xs font-semibold text-foreground mb-2">
          {isVi ? "Bảng So sánh Quyết định Lựa chọn Primary Key" : "Primary Key Architecture Decision Matrix"}
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-2 font-medium">{isVi ? "Loại Key" : "Key Type"}</th>
              <th className="pb-2 font-medium">{isVi ? "Kích thước" : "Byte Size"}</th>
              <th className="pb-2 font-medium">{isVi ? "Ghi tuần tự" : "Sequential"}</th>
              <th className="pb-2 font-medium">{isVi ? "Chống rò rỉ ID" : "No Enumerate"}</th>
              <th className="pb-2 font-medium">{isVi ? "Phân tán đa node" : "Distributed"}</th>
              <th className="pb-2 font-medium">{isVi ? "Khuyến nghị sử dụng" : "Best For"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50 text-foreground">
            <tr>
              <td className="py-2 font-medium">BIGINT</td>
              <td className="py-2 font-mono">8 bytes</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "100% Tuần tự" : "100% Seq"}</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-medium">{isVi ? "Không (Rò rỉ ID)" : "No (Leaks count)"}</td>
              <td className="py-2 text-amber-700 dark:text-amber-400">{isVi ? "Khó (Cần lock/sequence)" : "Hard (Lock needed)"}</td>
              <td className="py-2 text-muted-foreground">{isVi ? "Bảng nội bộ, logs, analytics, micro-app" : "Internal tables, logs, analytics"}</td>
            </tr>
            <tr className="bg-emerald-500/5">
              <td className="py-2 font-bold text-emerald-700 dark:text-emerald-400">UUID v7</td>
              <td className="py-2 font-mono font-semibold">16 bytes</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "Tuần tự ms" : "Monotonic ms"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "Bảo vệ tuyệt đối" : "Protected (74b)"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "Hoàn hảo (Zero-lock)" : "Perfect (Zero-lock)"}</td>
              <td className="py-2 font-medium text-emerald-700 dark:text-emerald-400">{isVi ? "Chuẩn mực mặc định cho SaaS, API, E-commerce" : "Default standard for SaaS, APIs, E-commerce"}</td>
            </tr>
            <tr>
              <td className="py-2 font-medium">ULID</td>
              <td className="py-2 font-mono">16B / 26 chars</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "Tuần tự ms" : "Monotonic ms"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "Bảo vệ tốt" : "Protected"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{isVi ? "Rất tốt" : "Great"}</td>
              <td className="py-2 text-muted-foreground">{isVi ? "Hệ thống cần ID thân thiện URL (Base32)" : "Systems needing URL-safe IDs (Base32)"}</td>
            </tr>
            <tr className="bg-rose-500/5">
              <td className="py-2 font-medium text-rose-700 dark:text-rose-400">UUID v4 (Binary)</td>
              <td className="py-2 font-mono">16 bytes</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-semibold">{isVi ? "Ngẫu nhiên (Split 50%)" : "Random (Severe split)"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{isVi ? "Bảo vệ tốt" : "Protected"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{isVi ? "Rất tốt" : "Great"}</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 text-[11px]">{isVi ? "Chỉ dùng khi bảng dưới 500k dòng" : "Only acceptable for small tables (<500k)"}</td>
            </tr>
            <tr className="bg-rose-500/10">
              <td className="py-2 font-medium text-rose-700 dark:text-rose-400">UUID v4 (Text 36B)</td>
              <td className="py-2 font-mono text-rose-700 dark:text-rose-400 font-bold">36 bytes</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-semibold">{isVi ? "Ngẫu nhiên (Tồi tệ nhất)" : "Random (Worst)"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{isVi ? "Bảo vệ tốt" : "Protected"}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{isVi ? "Rất tốt" : "Great"}</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-bold text-[11px]">{isVi ? "Anti-pattern! Cần refactor gấp" : "Anti-pattern! Migrate immediately"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
