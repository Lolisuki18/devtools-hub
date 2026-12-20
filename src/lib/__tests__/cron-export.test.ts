import { describe, expect, it } from "vitest";
import { buildCronExports, expandWeekdays, shortestGapMinutes } from "../cron-export-utils";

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
    expect(r.value.warnings).toEqual([
      { kind: "github-utc", timezone: "Asia/Ho_Chi_Minh" },
      { kind: "eventbridge-utc", timezone: "Asia/Ho_Chi_Minh" },
    ]);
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

describe("Quartz and EventBridge", () => {
  const exportsOf = (expression: string) => {
    const r = buildCronExports(expression, "UTC", FROM);
    if (!r.ok) throw new Error("expected ok");
    return r.value;
  };

  it("puts seconds first and ? in the unused day field", () => {
    expect(exportsOf("0 9 * * *").quartz).toBe("0 0 9 * * ?");
    expect(exportsOf("0 9 * * *").eventBridge).toBe("cron(0 9 * * ? *)");
    expect(exportsOf("30 8 15 * *").quartz).toBe("0 30 8 15 * ?");
    expect(exportsOf("30 8 15 * *").eventBridge).toBe("cron(30 8 15 * ? *)");
  });

  it("writes weekdays as names, because their numbers differ between dialects", () => {
    // classic cron: 1-5 is Monday to Friday; Quartz and EventBridge count 1 as Sunday.
    expect(exportsOf("0 9 * * 1-5").quartz).toBe("0 0 9 ? * MON-FRI");
    expect(exportsOf("0 9 * * 1-5").eventBridge).toBe("cron(0 9 ? * MON-FRI *)");
    expect(exportsOf("0 9 * * 0").quartz).toBe("0 0 9 ? * SUN");
    expect(exportsOf("0 9 * * 7").quartz).toBe("0 0 9 ? * SUN");
    expect(exportsOf("0 9 * * mon,wed,fri").quartz).toBe("0 0 9 ? * MON,WED,FRI");
    expect(exportsOf("0 9 * * 1,2,3,5").quartz).toBe("0 0 9 ? * MON-WED,FRI");
    expect(exportsOf("0 9 * * */2").quartz).toBe("0 0 9 ? * SUN,TUE,THU,SAT");
  });

  it("gives * / n an explicit start, and treats every day of the week as no restriction", () => {
    expect(exportsOf("*/15 */2 * * *").quartz).toBe("0 0/15 0/2 * * ?");
    expect(exportsOf("0 0 */2 */3 *").quartz).toBe("0 0 0 1/2 1/3 ?");
    expect(exportsOf("0 9 * * 0-6").quartz).toBe("0 0 9 * * ?");
  });

  it("refuses to write both day fields, and syntax that means something else in Quartz", () => {
    const both = exportsOf("0 9 1 * 1");
    expect(both.quartz).toBeUndefined();
    expect(both.eventBridge).toBeUndefined();
    expect(both.warnings).toContainEqual({ kind: "both-days" });
    expect(exportsOf("0 9 L * *").warnings).toContainEqual({ kind: "quartz-syntax" });
    expect(exportsOf("0 9 * * 5#2").quartz).toBeUndefined();
  });
});

describe("expandWeekdays", () => {
  it("reads numbers, names, ranges, steps and 7 as Sunday", () => {
    expect([...expandWeekdays("1-5")!]).toEqual([1, 2, 3, 4, 5]);
    expect([...expandWeekdays("SAT,SUN")!].sort()).toEqual([0, 6]);
    expect([...expandWeekdays("2/2")!]).toEqual([2, 4, 6]);
    expect([...expandWeekdays("7")!]).toEqual([0]);
  });
  it("returns null for what it cannot read", () => {
    for (const bad of ["8", "5-1", "x", "1-", "*/0", "1#2"]) expect(expandWeekdays(bad), bad).toBeNull();
  });
});
