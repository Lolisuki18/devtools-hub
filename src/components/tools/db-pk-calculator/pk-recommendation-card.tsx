"use client";

import { STRINGS } from "./pk-recommendation-card.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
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
}

export function PkRecommendationCard({ engine }: PkRecommendationCardProps) {
  const ui = useToolStrings(STRINGS);
  const isPostgres = engine === "postgres";

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Gold Standard Card */}
      <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-800 dark:text-emerald-400">
                <Sparkles className="size-4" />
              </div>
              <CardTitle className="text-base font-bold text-foreground">
                {ui.architecturalRecommendationWhyUuidV7}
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
                <span>{ui.timeLocalityMonotonic}</span>
              </div>
              <p className="text-xs">
                {ui.theFirst48BitsEncode}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <ShieldCheck className="size-4 text-sky-700 dark:text-sky-400" />
                <span>{ui.enumerationAttackImmune}</span>
              </div>
              <p className="text-xs">
                {ui.withBigint123}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Server className="size-4 text-indigo-700 dark:text-indigo-400" />
                <span>{ui.zeroLockDistributedGen}</span>
              </div>
              <p className="text-xs">
                {ui.generateUniqueIdsDirectlyIn}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Engine Specific Warning Card */}
      <Card className={isPostgres ? "border-sky-500/30 bg-sky-500/5" : "border-rose-500/30 bg-rose-500/5"}>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className={`flex size-7 items-center justify-center rounded-md ${isPostgres ? "bg-sky-500/20 text-sky-800 dark:text-sky-400" : "bg-rose-500/20 text-rose-700 dark:text-rose-400"}`}>
              {isPostgres ? <Database className="size-4" /> : <AlertOctagon className="size-4" />}
            </div>
            <CardTitle className="text-sm font-semibold text-foreground">
              {isPostgres
                ? (ui.postgresqlStorageHeapTableStandalone)
                : (ui.theMysqlInnodbClusteredIndex)}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground leading-relaxed">
          {isPostgres ? (
            <p>
              {ui.inPostgresqlTablesAreHeap}
            </p>
          ) : (
            <p>
              {ui.inMysqlInnodbTheTable}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Decision Matrix Table */}
      <div className="overflow-x-auto rounded-xl border bg-card p-3">
        <div className="text-xs font-semibold text-foreground mb-2">
          {ui.primaryKeyArchitectureDecisionMatrix}
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-2 font-medium">{ui.keyType}</th>
              <th className="pb-2 font-medium">{ui.byteSize}</th>
              <th className="pb-2 font-medium">{ui.sequential}</th>
              <th className="pb-2 font-medium">{ui.noEnumerate}</th>
              <th className="pb-2 font-medium">{ui.distributed}</th>
              <th className="pb-2 font-medium">{ui.bestFor}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50 text-foreground">
            <tr>
              <td className="py-2 font-medium">BIGINT</td>
              <td className="py-2 font-mono">8 bytes</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.text100Seq}</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-medium">{ui.noLeaksCount}</td>
              <td className="py-2 text-amber-700 dark:text-amber-400">{ui.hardLockNeeded}</td>
              <td className="py-2 text-muted-foreground">{ui.internalTablesLogsAnalytics}</td>
            </tr>
            <tr className="bg-emerald-500/5">
              <td className="py-2 font-bold text-emerald-700 dark:text-emerald-400">UUID v7</td>
              <td className="py-2 font-mono font-semibold">16 bytes</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.monotonicMs}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.protected74b}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.perfectZeroLock}</td>
              <td className="py-2 font-medium text-emerald-700 dark:text-emerald-400">{ui.defaultStandardForSaasApis}</td>
            </tr>
            <tr>
              <td className="py-2 font-medium">ULID</td>
              <td className="py-2 font-mono">16B / 26 chars</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.monotonicMs}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.protected}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400 font-semibold">{ui.great}</td>
              <td className="py-2 text-muted-foreground">{ui.systemsNeedingUrlSafeIds}</td>
            </tr>
            <tr className="bg-rose-500/5">
              <td className="py-2 font-medium text-rose-700 dark:text-rose-400">UUID v4 (Binary)</td>
              <td className="py-2 font-mono">16 bytes</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-semibold">{ui.randomSevereSplit}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{ui.protected}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{ui.great}</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 text-[11px]">{ui.onlyAcceptableForSmallTables}</td>
            </tr>
            <tr className="bg-rose-500/10">
              <td className="py-2 font-medium text-rose-700 dark:text-rose-400">UUID v4 (Text 36B)</td>
              <td className="py-2 font-mono text-rose-700 dark:text-rose-400 font-bold">36 bytes</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-semibold">{ui.randomWorst}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{ui.protected}</td>
              <td className="py-2 text-emerald-700 dark:text-emerald-400">{ui.great}</td>
              <td className="py-2 text-rose-700 dark:text-rose-400 font-bold text-[11px]">{ui.antiPatternMigrateImmediately}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
