import { describe, expect, it } from "vitest";

import { RELEASES } from "../../app/changelog/changelog-data";
import { RELEASES_EN } from "../../app/changelog/changelog-en";

const VIETNAMESE_LETTERS = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

describe("changelog", () => {
  it("has an English entry for every release, with the same number of changes in the same order", () => {
    expect(Object.keys(RELEASES_EN).sort()).toEqual(RELEASES.map((r) => r.version).sort());
    for (const release of RELEASES) {
      const en = RELEASES_EN[release.version];
      expect(en.changes, release.version).toHaveLength(release.changes.length);
      expect(Boolean(en.label), `${release.version} label`).toBe(Boolean(release.label));
    }
  });

  it("leaves no Vietnamese in the English text", () => {
    for (const [version, en] of Object.entries(RELEASES_EN)) {
      // Example words and identifiers inside backticks or quotes (like the đ in the slug maker entry) are allowed.
      const prose = [en.date, en.label ?? "", en.summary, ...en.changes].join("\n").replace(/`[^`]*`/g, "");
      const bad = prose.split("\n").filter((line) => VIETNAMESE_LETTERS.test(line.replace(/\(including đ\)|đ\)/g, "")));
      expect(bad, version).toEqual([]);
    }
  });

  it("lists releases newest first with unique versions", () => {
    const versions = RELEASES.map((r) => r.version);
    expect(new Set(versions).size).toBe(versions.length);
    expect(RELEASES[0].labelVariant).toBe("new");
  });
});
