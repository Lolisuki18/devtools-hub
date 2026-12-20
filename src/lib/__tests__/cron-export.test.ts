import { describe, expect, it } from "vitest";
import { buildCronExports, shortestGapMinutes } from "../cron-export-utils";

const FROM = new Date("2026-12-20T00:00:00Z");

describe("buildCronExports", () => {
  it("writes a GitHub Actions trigger and a Kubernetes CronJob for the same schedule", () => {
    const r = buildCronExports("0 9 * * 1-5", "UTC", FROM);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.githubActions).toBe('on:\n  schedule:\n    - cron: "0 9 * * 1-5"');
    expect(r.value.kubernetes).toContain('schedule: "0 9 * * 1-5"');
    expect(r.value.kubernetes).not.toContain("timeZone");
    expect(r.value.warnings).toEqual([]);
  });

  it("gives Kubernetes the zone and warns that GitHub will read the schedule as UTC", () => {
    const r = buildCronExports("30 8 * * *", "Asia/Ho_Chi_Minh", FROM);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.kubernetes).toContain('timeZone: "Asia/Ho_Chi_Minh"');
    expect(r.value.warnings).toEqual([{ kind: "github-utc", timezone: "Asia/Ho_Chi_Minh" }]);
  });

  it("warns when the schedule runs more often than GitHub allows", () => {
    const r = buildCronExports("*/2 * * * *", "UTC", FROM);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.warnings).toEqual([{ kind: "github-too-frequent", minutes: 2 }]);
    const ok = buildCronExports("*/5 * * * *", "UTC", FROM);
    if (!ok.ok) throw new Error("expected ok");
    expect(ok.value.warnings).toEqual([]);
  });

  it("writes an @macro out as five fields and tidies whitespace", () => {
    const r = buildCronExports("@daily", "UTC", FROM);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.schedule).toBe("0 0 * * *");
    const spaced = buildCronExports("  5   4 *  * * ", "UTC", FROM);
    if (!spaced.ok) throw new Error("expected ok");
    expect(spaced.value.schedule).toBe("5 4 * * *");
  });

  it("refuses a schedule with seconds, an invalid one, and anything that could break out of the YAML string", () => {
    expect(buildCronExports("*/10 * * * * *", "UTC", FROM)).toEqual({ ok: false, reason: "seconds" });
    expect(buildCronExports("not a cron", "UTC", FROM)).toEqual({ ok: false, reason: "invalid" });
    expect(buildCronExports("", "UTC", FROM)).toEqual({ ok: false, reason: "invalid" });
    expect(buildCronExports('0 9 * * *"\nkind: Evil', "UTC", FROM)).toEqual({ ok: false, reason: "unsafe" });
    expect(buildCronExports("0 9 * * * $(id)", "UTC", FROM).ok).toBe(false);
  });

  it("falls back to UTC for a zone name it cannot trust", () => {
    const r = buildCronExports("0 9 * * *", 'Evil"\nkind: X', FROM);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.kubernetes).not.toContain("Evil");
    expect(r.value.kubernetes).not.toContain("timeZone");
  });
});

describe("shortestGapMinutes", () => {
  it("is the smallest distance between consecutive runs", () => {
    expect(shortestGapMinutes("*/15 * * * *", "UTC", FROM)).toBe(15);
    expect(shortestGapMinutes("0,1 * * * *", "UTC", FROM)).toBe(1);
    expect(shortestGapMinutes("0 0 * * *", "UTC", FROM)).toBe(1440);
  });
});
