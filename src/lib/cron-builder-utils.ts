export type CronFieldId = "minute" | "hour" | "dayOfMonth" | "month" | "dayOfWeek";
export type FieldMode = "every" | "step" | "values" | "range";

export interface FieldSpec {
  mode: FieldMode;
  /** step mode: every N */
  step: number;
  /** values mode: selected values */
  values: number[];
  /** range mode */
  from: number;
  to: number;
}

export interface FieldMeta {
  id: CronFieldId;
  min: number;
  max: number;
  /** 1-based fields (day of month, month) vs 0-based */
  names?: string[];
}

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const FIELD_METAS: FieldMeta[] = [
  { id: "minute", min: 0, max: 59 },
  { id: "hour", min: 0, max: 23 },
  { id: "dayOfMonth", min: 1, max: 31 },
  { id: "month", min: 1, max: 12, names: MONTH_NAMES },
  { id: "dayOfWeek", min: 0, max: 6, names: WEEKDAY_NAMES },
];

export function defaultSpec(meta: FieldMeta): FieldSpec {
  return { mode: "every", step: 5, values: [meta.min], from: meta.min, to: meta.max };
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));

/** Turns a field spec into cron syntax. Out-of-range input is clamped so the result is always valid. */
export function buildField(spec: FieldSpec, meta: FieldMeta): string {
  switch (spec.mode) {
    case "every":
      return "*";
    case "step": {
      const step = clamp(spec.step, 1, meta.max - meta.min + 1);
      return step === 1 ? "*" : `*/${step}`;
    }
    case "range": {
      const from = clamp(spec.from, meta.min, meta.max);
      const to = clamp(spec.to, meta.min, meta.max);
      return from === to ? String(from) : `${Math.min(from, to)}-${Math.max(from, to)}`;
    }
    case "values": {
      const values = Array.from(new Set(spec.values.map((v) => clamp(v, meta.min, meta.max)))).sort((a, b) => a - b);
      return values.length === 0 ? "*" : values.join(",");
    }
  }
}

export function buildCronExpression(specs: Record<CronFieldId, FieldSpec>): string {
  return FIELD_METAS.map((meta) => buildField(specs[meta.id], meta)).join(" ");
}

export function defaultSpecs(): Record<CronFieldId, FieldSpec> {
  return Object.fromEntries(FIELD_METAS.map((m) => [m.id, defaultSpec(m)])) as Record<CronFieldId, FieldSpec>;
}

/** Best-effort inverse of buildField so a pasted expression can populate the pickers. */
export function parseField(text: string, meta: FieldMeta): FieldSpec {
  const base = defaultSpec(meta);
  if (text === "*") return base;
  const step = text.match(/^\*\/(\d+)$/);
  if (step) return { ...base, mode: "step", step: Number(step[1]) };
  const range = text.match(/^(\d+)-(\d+)$/);
  if (range) return { ...base, mode: "range", from: Number(range[1]), to: Number(range[2]) };
  if (/^\d+(,\d+)*$/.test(text)) return { ...base, mode: "values", values: text.split(",").map(Number) };
  return base;
}

export function parseCronExpression(expression: string): Record<CronFieldId, FieldSpec> | null {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) return null;
  const specs = defaultSpecs();
  FIELD_METAS.forEach((meta, i) => {
    specs[meta.id] = parseField(parts[i], meta);
  });
  return specs;
}
