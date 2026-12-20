#!/usr/bin/env node
/**
 * JavaScript size budget. After `npm run build`, compares each route's first-load JS (uncompressed bytes,
 * from .next/diagnostics/route-bundle-stats.json) with the sizes recorded in bundle-budget.json.
 *
 *   node scripts/bundle-budget.cjs            check; exits 1 when a route grew past the tolerance
 *   node scripts/bundle-budget.cjs --update   record the current sizes as the new baseline
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const STATS = path.join(ROOT, ".next", "diagnostics", "route-bundle-stats.json");
const BASELINE = path.join(ROOT, "bundle-budget.json");
/** A route may grow by this share of its recorded size before the check fails. */
const TOLERANCE = 0.1;
/** Below this many bytes of growth a route never fails, so a tiny page cannot trip the share on a few KB. */
const MIN_GROWTH = 20 * 1024;

/** Sizes in bytes by route, from the stats the build writes. */
function sizesFromStats(stats) {
  const out = {};
  for (const entry of stats) out[entry.route] = entry.firstLoadUncompressedJsBytes;
  return out;
}

/**
 * @param {Record<string, number>} current sizes now
 * @param {Record<string, number>} baseline recorded sizes
 * @returns {{ grown: {route:string, was:number, now:number}[], added: string[], removed: string[] }}
 */
function compareBudget(current, baseline, tolerance = TOLERANCE, minGrowth = MIN_GROWTH) {
  const grown = [];
  const added = [];
  for (const [route, now] of Object.entries(current)) {
    const was = baseline[route];
    if (was === undefined) {
      added.push(route);
      continue;
    }
    if (now > was * (1 + tolerance) && now - was > minGrowth) grown.push({ route, was, now });
  }
  const removed = Object.keys(baseline).filter((r) => !(r in current));
  return { grown, added, removed };
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

function main() {
  if (!fs.existsSync(STATS)) {
    console.error("No build stats found. Run `npm run build` first.");
    process.exit(2);
  }
  const current = sizesFromStats(JSON.parse(fs.readFileSync(STATS, "utf8")));

  if (process.argv.includes("--update")) {
    const sorted = Object.fromEntries(Object.entries(current).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(BASELINE, JSON.stringify(sorted, null, 2) + "\n");
    console.log(`Recorded ${Object.keys(sorted).length} routes in bundle-budget.json`);
    return;
  }

  const baseline = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
  const { grown, added, removed } = compareBudget(current, baseline);
  for (const r of added) console.log(`new route ${r}: ${kb(current[r])} (not in the baseline yet)`);
  for (const r of removed) console.log(`route ${r} is in the baseline but no longer built`);
  if (grown.length === 0) {
    console.log(`JS budget OK: ${Object.keys(current).length} routes within ${TOLERANCE * 100}% of the baseline.`);
    if (added.length || removed.length) console.log("Run `node scripts/bundle-budget.cjs --update` to record the route changes.");
    return;
  }
  console.error(`JS budget exceeded on ${grown.length} route(s):`);
  for (const g of grown) console.error(`  ${g.route}: ${kb(g.was)} -> ${kb(g.now)} (+${(((g.now - g.was) / g.was) * 100).toFixed(0)}%)`);
  console.error("If the growth is intended, run `node scripts/bundle-budget.cjs --update` and commit bundle-budget.json.");
  process.exit(1);
}

if (require.main === module) main();

module.exports = { sizesFromStats, compareBudget, TOLERANCE, MIN_GROWTH };
