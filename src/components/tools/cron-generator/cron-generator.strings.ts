import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Tạo biểu thức Cron",
    description: "Chọn lịch chạy bằng giao diện trực quan — nhận biểu thức Cron, diễn giải và các lần chạy kế tiếp.",
    presets: "Mẫu nhanh",
    result: "Biểu thức Cron",
    fromExpr: "Hoặc dán biểu thức để chỉnh sửa",
    applyExpr: "Áp dụng",
    badExpr: "Cần đúng 5 trường (phút giờ ngày tháng thứ)",
    unsupported: "Chỉ nhận mẫu *, */N, a-b, a,b,c",
    next: "5 lần chạy tiếp theo (UTC)",
    copy: "Sao chép",
    step: "Mỗi",
    from: "Từ",
    to: "đến",
  },
  {
    title: "Cron Expression Generator",
    description: "Pick a schedule visually — get the cron expression, a plain-language summary and the next runs.",
    presets: "Quick presets",
    result: "Cron expression",
    fromExpr: "Or paste an expression to edit",
    applyExpr: "Apply",
    badExpr: "Needs exactly 5 fields (min hour dom month dow)",
    unsupported: "Only *, */N, a-b and a,b,c patterns are supported",
    next: "Next 5 runs (UTC)",
    copy: "Copy",
    step: "Every",
    from: "From",
    to: "to",
  }
);
