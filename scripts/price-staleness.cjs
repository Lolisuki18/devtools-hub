#!/usr/bin/env node
/**
 * How old are the AI model prices? Reads PRICES_CHECKED_AT from src/lib/ai-tokenizer-utils.ts and reports its age.
 *
 *   node scripts/price-staleness.cjs [--max 60]
 *
 * Prints the age, and when GITHUB_OUTPUT is set writes `age=<days>` and `stale=true|false` there for a workflow.
 * It never fails on a stale table: the weekly workflow turns that into an issue instead.
 */
const fs = require("fs");
const path = require("path");

const SOURCE = path.resolve(__dirname, "..", "src", "lib", "ai-tokenizer-utils.ts");
const DAY_MS = 86_400_000;

/** The YYYY-MM-DD in `export const PRICES_CHECKED_AT = "…"`, or null. */
function checkedAt(source) {
  const m = source.match(/PRICES_CHECKED_AT\s*=\s*"(\d{4}-\d{2}-\d{2})"/);
  return m ? m[1] : null;
}

/** Whole days from `checked` (YYYY-MM-DD) to `now`, or null for a date that does not exist. */
function ageDays(checked, now = new Date()) {
  const t = Date.parse(checked);
  return Number.isNaN(t) ? null : Math.floor((now.getTime() - t) / DAY_MS);
}

function main(argv) {
  const at = argv.indexOf("--max");
  const max = at >= 0 ? Number(argv[at + 1]) : 60;
  const date = checkedAt(fs.readFileSync(SOURCE, "utf8"));
  const age = date === null ? null : ageDays(date);
  if (age === null || !Number.isFinite(max)) {
    console.error("Could not read PRICES_CHECKED_AT from " + SOURCE);
    process.exit(2);
  }
  const stale = age > max;
  console.log(`Prices were checked on ${date}, ${age} days ago (limit ${max}): ${stale ? "stale" : "fresh"}.`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `age=${age}\nstale=${stale}\ndate=${date}\n`);
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { checkedAt, ageDays };
