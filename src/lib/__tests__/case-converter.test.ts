import { describe, expect, it } from "vitest";

import { CASE_STYLES, convertCase, splitWords } from "../case-converter-utils";

describe("case-converter-utils", () => {
  it("splits separators, camel boundaries and acronyms", () => {
    expect(splitWords("fooBar_baz-qux.quux/corge")).toEqual(["foo", "bar", "baz", "qux", "quux", "corge"]);
    expect(splitWords("HTTPServerError")).toEqual(["http", "server", "error"]);
    expect(splitWords("parseV2Json")).toEqual(["parse", "v2", "json"]);
    expect(splitWords("  --  ")).toEqual([]);
  });

  it("converts to every style", () => {
    const input = "user profile_ID";
    const expected: Record<string, string> = {
      camel: "userProfileId",
      pascal: "UserProfileId",
      snake: "user_profile_id",
      constant: "USER_PROFILE_ID",
      kebab: "user-profile-id",
      train: "User-Profile-Id",
      dot: "user.profile.id",
      path: "user/profile/id",
      sentence: "User profile id",
      title: "User Profile Id",
      lower: "user profile id",
      upper: "USER PROFILE ID",
    };
    expect(Object.keys(expected).sort()).toEqual([...CASE_STYLES].sort());
    for (const style of CASE_STYLES) expect(convertCase(input, style)).toBe(expected[style]);
  });

  it("converts each line independently and keeps blank lines", () => {
    expect(convertCase("fooBar\n\nbaz_qux\r\nHello World", "snake")).toBe("foo_bar\n\nbaz_qux\nhello_world");
  });

  it("handles unicode letters", () => {
    expect(convertCase("xin chào Việt Nam", "kebab")).toBe("xin-chào-việt-nam");
  });
});
