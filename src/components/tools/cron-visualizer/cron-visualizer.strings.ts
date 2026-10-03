import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Trình mô phỏng lịch Cron",
    description:
      "Dịch biểu thức Cron sang ngôn ngữ tự nhiên và tính thời điểm chạy kế tiếp - không nhầm lẫn múi giờ.",
    inputLabel: "Biểu thức Cron",
    presets: "Mẫu nhanh",
    translationLabel: "Diễn giải",
    invalidTitle: "Biểu thức Cron không hợp lệ",
    nextRunsLabel: "Các lần chạy tiếp theo",
    timezoneLabel: "Múi giờ hiển thị",
    waiting: "Nhập biểu thức hợp lệ để xem lịch chạy",
    next: "Kế tiếp",
    copy: "Sao chép",
    valid: "Hợp lệ",
    invalid: "Không hợp lệ",
  },
  {
    title: "Cron Expression Visualizer",
    description:
      "Translate cron expressions to plain language and compute upcoming run times - without timezone confusion.",
    inputLabel: "Cron expression",
    presets: "Quick presets",
    translationLabel: "Translation",
    invalidTitle: "Invalid cron expression",
    nextRunsLabel: "Next executions",
    timezoneLabel: "Display timezone",
    waiting: "Enter a valid expression to see the schedule",
    next: "Next",
    copy: "Copy",
    valid: "Valid",
    invalid: "Invalid",
  },
);
