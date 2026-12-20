import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Unix Timestamp Converter",
  category: "Data",
  overview:
    "A Unix timestamp is the number of seconds (or milliseconds) elapsed since 00:00:00 UTC on 1 January 1970, the most common time format in logs, JWTs (`exp`, `iat`), databases and APIs. The trouble is that people cannot read `1700000000`, and the same instant shows differently in each time zone. This tool detects the unit (seconds, milliseconds, microseconds, nanoseconds) from the digit count, shows the date and time in the time zone you choose, and converts back from a date and time to a timestamp. All processing uses the browser's `Intl.DateTimeFormat` and no data is sent anywhere.",
  features: [
    {
      title: "Automatic timestamp unit detection",
      description:
        "10 digits are read as seconds, 13 as milliseconds, 16 as microseconds, 19 as nanoseconds. You can also paste an ISO 8601 or RFC 2822 date string directly and the tool still understands it.",
    },
    {
      title: "Display in a chosen time zone",
      description:
        "Choose the device time zone, UTC, New York, London or Tokyo; the result includes the offset (for example GMT+7) and handles daylight saving time (DST) correctly for each moment.",
    },
    {
      title: "Two-way conversion and one-click copy",
      description:
        "The reverse direction lets you pick a date and time in the selected time zone and get seconds, milliseconds, ISO 8601 and RFC 2822. Each value has its own copy button, and the \"Now\" clock updates every second.",
    },
  ],
  cheatsheet: {
    title: "Unit detection by digit count",
    description: "The tool guesses the unit from the length of the number, as many libraries and logs do:",
    headers: ["Digits", "Unit", "Example (same instant)"],
    rows: [
      ["10", "Seconds (s)", "1700000000"],
      ["13", "Milliseconds (ms), JavaScript `Date.now()`", "1700000000000"],
      ["16", "Microseconds (µs)", "1700000000000000"],
      ["19", "Nanoseconds (ns), Go `time.UnixNano()`", "1700000000000000000"],
    ],
  },
  faqs: [
    {
      question: "Why does the same timestamp show different dates and times?",
      answer:
        "A timestamp is always a single point on the time axis (in UTC); only how the date and time are displayed depends on the time zone. For example 1700000000 is 22:13:20 UTC but 05:13:20 the next day in Vietnam time (UTC+7). Change the time zone in the tool to see the difference.",
    },
    {
      question: "I pasted a 13-digit number and got the year 1970. Why?",
      answer:
        "That happens when a system treats a millisecond value as seconds (or the reverse). The tool detects the unit from the digit count, so it usually avoids this; if you see 1970, check which unit your data source is using.",
    },
    {
      question: "What is the Year 2038 problem (Y2038)?",
      answer:
        "Systems that store timestamps in a signed 32-bit integer overflow at 03:14:07 UTC on 19 January 2038 (the value 2147483647). JavaScript and most modern 64-bit systems are unaffected, but embedded systems and older databases need checking.",
    },
  ],
};
