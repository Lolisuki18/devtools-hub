import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Cron Expression Generator",
  category: "Data",
  overview:
    "Writing a Cron expression by hand is easy to get wrong, especially the order of the five fields and the difference between `*/15` and `15`. This tool reverses the Cron Visualizer: you pick the schedule in a form (any value, every N, specific values or a range for each of minute, hour, day, month and weekday) and it generates the expression, with a plain-language explanation and the next five runs in UTC. You can also paste an existing expression to edit it visually.",
  features: [
    {
      title: "Four ways to set each field",
      description:
        "Any value (`*`), every N (`*/N`), specific values (`1,15,30`) or a range (`9-17`). Out-of-range values are clamped, so the generated expression is always valid.",
    },
    {
      title: "Explanation and upcoming runs",
      description:
        "The expression is translated into readable text and the next five runs are listed, so you can confirm the schedule is what you intended before pasting it into crontab or CI.",
    },
    {
      title: "Paste to edit, ready-made presets",
      description:
        "Paste a 5-field expression to load it back into the form (supports `*`, `*/N`, `a-b`, `a,b,c`), or click a quick preset such as \"Every 15 minutes\" or \"Business hours\". Expressions that use more complex syntax are reported as not yet supported.",
    },
  ],
  cheatsheet: {
    title: "The five Cron fields",
    description: "Order and value range of a standard 5-field Cron expression:",
    headers: ["Position", "Field", "Range"],
    rows: [
      ["1", "Minute", "0–59"],
      ["2", "Hour", "0–23"],
      ["3", "Day of month", "1–31"],
      ["4", "Month", "1–12"],
      ["5", "Day of week", "0–6 (0 = Sunday)"],
    ],
  },
  faqs: [
    {
      question: "Why are run times shown in UTC?",
      answer:
        "Most servers and CI services (GitHub Actions, Kubernetes CronJob) run Cron in UTC. Showing UTC avoids time-zone mix-ups; if you need local time, use the Cron Visualizer, which has a time-zone picker.",
    },
    {
      question: "What happens if I set both \"Day of month\" and \"Day of week\"?",
      answer:
        "In traditional Cron, when neither field is `*`, the job runs when EITHER condition matches (an OR), not both. This surprises many people; for something like \"the first Monday of the month\" add an extra check in the script.",
    },
    {
      question: "What about syntax like `L`, `#` or `?` (Quartz)?",
      answer:
        "The tool generates standard 5-field Unix Cron. The Quartz/Spring extensions belong to a different dialect and are not supported in the visual mode.",
    },
  ],
};
