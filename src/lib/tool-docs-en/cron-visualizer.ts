import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Cron Expression Visualizer",
  category: "Data",
  overview:
    "A Cron expression (5 fields: minute, hour, day of month, month, day of week) is the standard scheduling syntax on Unix/Linux, crontab, GitHub Actions and most job schedulers, yet it is very hard to read at a glance: `0 22 * * 1-5` means nothing until you look it up. Time zones make it worse: most production servers run crontab in UTC no matter where the developer is, hence the classic \"I thought the job ran at 10 pm my time, but it ran at 10 pm UTC, which is 5 am the next day in Vietnam\". The Verdbench Cron Visualizer solves both: it translates the expression into a plain-language sentence and computes the next runs (always treating the expression as a UTC schedule, like a real server), and lets you see the same moments converted to your device time or any common server time zone through a dropdown.",
  features: [
    {
      title: "Bilingual plain-language explanation",
      description:
        "The Cron expression is described in full sentences in English or Vietnamese (for example \"At 22:00, Monday through Friday\"), using the cronstrue library and its official language packs.",
    },
    {
      title: "Convert to any time zone for comparison",
      description:
        "The upcoming runs are computed once in the zone the expression is written in (UTC by default, like a real server). The time-zone dropdown (device time, UTC, America/New_York, Europe/London, Asia/Tokyo...) only changes how the same moments are DISPLAYED through Intl.DateTimeFormat, so you always see one schedule viewed in different zones.",
    },
    {
      title: "Compare several time zones at once, with daylight saving",
      description:
        "Choose the zone the expression is written in (for example a 09:00 schedule in America/New_York), then tick several zones to see every run in one table with its offset from UTC (GMT+7, GMT-4…). For a zone with daylight saving, the table shows the run moving by an hour when the clocks change, and the tool warns about the days in the coming year where your schedule has a run inside an hour that does not exist (clocks jump forward) or happens twice (clocks go back), which is where schedulers tend to skip or double-run.",
    },
    {
      title: "Export to GitHub Actions, Kubernetes, Quartz and AWS EventBridge",
      description:
        "From the expression you are looking at, the tool writes a ready `schedule` block for GitHub Actions and a Kubernetes CronJob to copy. Kubernetes (1.27 and later) also takes `timeZone`, so it keeps the zone you chose, while GitHub Actions always reads a schedule as UTC and does not run more often than every 5 minutes; both points are flagged as soon as your schedule runs into them. Quartz/Spring (with a seconds field) and AWS EventBridge (`cron(...)`) are written too: weekdays become names (MON-FRI) because those two count Sunday as 1, and the unused day field becomes `?`. A schedule that limits both the day of the month and the day of the week, or uses L, W or #, cannot be written in these two forms and the tool says so. An expression with a seconds field cannot be exported because GitHub Actions and Kubernetes take only 5 fields.",
    },
    {
      title: "Instant syntax validation",
      description:
        "An invalid expression (wrong field count, out-of-range values...) is caught at once by cron-parser and shown with a clear error instead of a misleading description.",
    },
  ],
  cheatsheet: {
    title: "Special characters and structure of a Cron expression",
    description:
      "Each field accepts the following special characters to describe a set of values. The slash `/` (step) is the one developers forget most often:",
    headers: ["Character", "Meaning", "Example", "Explanation"],
    rows: [
      ["*", "Any value", "* * * * *", "Matches every valid value of the field, with no constraint"],
      [",", "List", "1,15,30 * * * *", "Runs at exactly the listed values: minutes 1, 15 and 30"],
      ["-", "Range", "9-17 * * * *", "Runs over the continuous range 9 to 17 (both ends included)"],
      ["/", "Step", "*/15 * * * *", "Repeats every 15 units starting from the field's minimum (minutes 0, 15, 30, 45), the easiest one to forget!"],
      ["?", "No specific value", "0 0 1 * ?", "Used in day-of-month or day-of-week when the other field is already set (common in Quartz Scheduler)"],
    ],
    codeSnippet: {
      title: "Order of the 5 fields in a standard Cron expression",
      code: "┌───────────── minute (0 - 59)\n│ ┌───────────── hour (0 - 23)\n│ │ ┌───────────── day of month (1 - 31)\n│ │ │ ┌───────────── month (1 - 12)\n│ │ │ │ ┌───────────── day of week (0 - 6, 0 = Sunday)\n│ │ │ │ │\n* * * * *",
    },
  },
  faqs: [
    {
      question: "How does the time-zone dropdown work: does it change the display or the schedule itself?",
      answer:
        "It only changes the DISPLAY. The Cron expression is evaluated exactly once by cron-parser assuming UTC (the real server default), giving a fixed set of absolute moments. The dropdown then only decides which time zone's wall clock Intl.DateTimeFormat uses to show those moments. Choosing \"Asia/Tokyo\" means \"the same schedule, but show me what the clock in Tokyo reads\", not \"recompute the schedule as if the server were in Tokyo\".",
    },
    {
      question: "Why is the time-zone list set to my device time by default?",
      answer:
        "Because it is the first question most developers need answered: \"if the job runs at hour X UTC, what time is that for me?\". Defaulting to device time shows that answer with no extra clicks, before you switch to UTC (server time) or another zone for comparison.",
    },
    {
      question: "Does the tool support 6-field cron (with seconds)?",
      answer:
        "Yes. The cron-parser library supports both the standard 5-field POSIX format and the extended 6-field format (a seconds field at the start, common in Quartz Scheduler and some Node.js/Java scheduling libraries). The tool detects the format from the number of parts you enter.",
    },
    {
      question: "Why are the \"next runs\" always calculated from the current time?",
      answer:
        "Because the aim is to simulate exactly what a real cron scheduler would do if you deployed this expression right now: cron-parser takes your current time as the anchor and finds the 8 nearest matching moments after it.",
    },
  ],
};
