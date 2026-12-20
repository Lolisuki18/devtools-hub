import { describe, expect, it } from "vitest";

import {
  compareZoneChoices,
  defaultCompareZones,
  formatCompactDate,
  getNextExecutions,
  isValidTimezone,
  utcOffsetLabel,
} from "../cron-utils";

const hourUtc = (d: { date: Date }) => d.date.getUTCHours();

describe("schedule time zone", () => {
  it("reads the fields as UTC by default", () => {
    const [first] = getNextExecutions("0 9 * * *", 1, undefined, new Date("2026-01-10T00:00:00Z"));
    expect(first.isoUtc).toBe("2026-01-10T09:00:00.000Z");
  });

  it("reads the fields in the given zone", () => {
    // 09:00 in Ho Chi Minh (UTC+7, no daylight saving) is 02:00 UTC.
    const [first] = getNextExecutions("0 9 * * *", 1, "Asia/Ho_Chi_Minh", new Date("2026-01-10T00:00:00Z"));
    expect(first.isoUtc).toBe("2026-01-10T02:00:00.000Z");
  });

  it("follows daylight saving: 09:00 in New York is 14:00 UTC in winter and 13:00 UTC in summer", () => {
    const winter = getNextExecutions("0 9 * * *", 1, "America/New_York", new Date("2026-01-10T00:00:00Z"));
    const summer = getNextExecutions("0 9 * * *", 1, "America/New_York", new Date("2026-07-10T00:00:00Z"));
    expect([hourUtc(winter[0]), hourUtc(summer[0])]).toEqual([14, 13]);
  });

  it("returns nothing for an invalid expression", () => {
    expect(getNextExecutions("not cron", 3, "UTC", new Date("2026-01-10T00:00:00Z"))).toEqual([]);
  });
});

describe("zone helpers", () => {
  it("labels the offset including daylight saving", () => {
    expect(utcOffsetLabel(new Date("2026-01-10T12:00:00Z"), "Asia/Ho_Chi_Minh")).toBe("GMT+7");
    expect(utcOffsetLabel(new Date("2026-01-10T12:00:00Z"), "America/New_York")).toBe("GMT-5");
    expect(utcOffsetLabel(new Date("2026-07-10T12:00:00Z"), "America/New_York")).toBe("GMT-4");
    expect(utcOffsetLabel(new Date("2026-07-10T12:00:00Z"), "UTC")).toBe("UTC");
  });

  it("formats a compact date in the zone", () => {
    expect(formatCompactDate(new Date("2026-01-10T02:00:00Z"), "Asia/Ho_Chi_Minh", "en")).toBe("10/01/2026, 09:00");
  });

  it("validates zone names", () => {
    expect(isValidTimezone("Asia/Tokyo")).toBe(true);
    expect(isValidTimezone("Mars/Olympus")).toBe(false);
  });

  it("puts the device zone first without duplicates", () => {
    expect(defaultCompareZones("UTC")).toEqual(["UTC", "America/New_York", "Asia/Tokyo"]);
    expect(defaultCompareZones("Pacific/Auckland")[0]).toBe("Pacific/Auckland");
    const choices = compareZoneChoices("Asia/Tokyo");
    expect(choices[0]).toBe("Asia/Tokyo");
    expect(new Set(choices).size).toBe(choices.length);
  });
});

describe("daylight saving notices", () => {
  const from = new Date("2027-01-01T00:00:00Z");

  it("flags a run that falls in the hour the clocks skip", async () => {
    const { findDstNotices } = await import("../cron-utils");
    const notices = findDstNotices("30 2 * * *", "America/New_York", from, 366);
    const gap = notices.find((n) => n.kind === "gap");
    expect(gap).toMatchObject({ date: "2027-03-14", from: "02:00", to: "03:00", runs: 1 });
    expect(gap?.at.toISOString()).toBe("2027-03-14T07:00:00.000Z");
  });

  it("flags a run that falls in the hour that happens twice", async () => {
    const { findDstNotices } = await import("../cron-utils");
    const overlap = findDstNotices("30 1 * * *", "America/New_York", from, 366).find((n) => n.kind === "overlap");
    expect(overlap).toMatchObject({ date: "2027-11-07", from: "01:00", to: "02:00", runs: 1 });
  });

  it("counts every run in the window for a frequent schedule", async () => {
    const { findDstNotices } = await import("../cron-utils");
    const gap = findDstNotices("*/15 * * * *", "Europe/London", from, 366).find((n) => n.kind === "gap");
    expect(gap).toMatchObject({ date: "2027-03-28", from: "01:00", to: "02:00", runs: 4 });
  });

  it("stays quiet when no run is affected, in UTC, and in zones without daylight saving", async () => {
    const { findDstNotices } = await import("../cron-utils");
    expect(findDstNotices("0 9 * * *", "America/New_York", from, 366)).toEqual([]);
    expect(findDstNotices("30 2 * * *", "UTC", from, 366)).toEqual([]);
    expect(findDstNotices("30 2 * * *", "Asia/Ho_Chi_Minh", from, 366)).toEqual([]);
  });

  it("ignores an invalid expression or zone", async () => {
    const { findDstNotices } = await import("../cron-utils");
    expect(findDstNotices("nope", "America/New_York", from)).toEqual([]);
    expect(findDstNotices("30 2 * * *", "Mars/Olympus", from)).toEqual([]);
  });
});
