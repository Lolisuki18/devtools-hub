"use client";

import { Table } from "lucide-react";

import { STRINGS } from "./ef-core-to-sql.strings";
import { Badge } from "@/components/ui/badge";
import type { ParseResult } from "@/lib/ef-core-to-sql-utils";

interface EfCoreEntityStripProps {
  entities: ParseResult["entities"];
  ui: Record<keyof typeof STRINGS.vi, string>;
}

/** Row of badges listing the tables detected in the C# input. */
export function EfCoreEntityStrip({ entities, ui }: EfCoreEntityStripProps) {
  return (
      <div className="shrink-0 flex items-center gap-2 overflow-x-auto py-1 px-1 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground shrink-0 flex items-center gap-1">
          <Table className="size-3.5 text-emerald-700 dark:text-emerald-400" />
          {ui.detectedTables}
        </span>
        {entities.map((ent, idx) => (
          <Badge
            key={idx}
            variant="outline"
            className="h-6 px-2 text-[11px] font-mono gap-1.5 border-border shrink-0 bg-background"
          >
            <span className="font-bold text-foreground">
              {ent.schema ? `${ent.schema}.${ent.tableName}` : ent.tableName}
            </span>
            <span className="text-muted-foreground text-[10px]">
              ({ent.columns.length} cols
              {ent.indexes.length > 0 && `, ${ent.indexes.length} idx`}
              {ent.foreignKeys.length > 0 && `, ${ent.foreignKeys.length} fk`})
            </span>
          </Badge>
        ))}
      </div>
  );
}
