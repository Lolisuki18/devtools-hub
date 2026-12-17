import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Thử JSONPath",
    description: "Truy vấn JSON bằng biểu thức JSONPath và xem ngay kết quả cùng đường dẫn",
    json: "Dữ liệu JSON",
    expression: "Biểu thức JSONPath",
    results: "Kết quả",
    sample: "Dùng dữ liệu mẫu",
    examples: "Ví dụ",
    invalidJson: "JSON không hợp lệ: {message}",
    invalidPath: "Biểu thức lỗi: {message} (vị trí {position})",
    emptyJson: "Dán JSON vào ô bên trái để bắt đầu.",
    noMatches: "Không có kết quả khớp.",
    matchCount: "{count} kết quả",
    truncated: "Chỉ hiển thị {count} kết quả đầu tiên.",
    copyAll: "Sao chép tất cả",
    copyValue: "Sao chép giá trị tại {path}",
  },
  {
    title: "JSONPath Tester",
    description: "Query JSON with JSONPath expressions and see matches with their paths",
    json: "JSON data",
    expression: "JSONPath expression",
    results: "Results",
    sample: "Use sample data",
    examples: "Examples",
    invalidJson: "Invalid JSON: {message}",
    invalidPath: "Invalid expression: {message} (position {position})",
    emptyJson: "Paste JSON on the left to get started.",
    noMatches: "No matches.",
    matchCount: "{count} matches",
    truncated: "Only the first {count} matches are shown.",
    copyAll: "Copy all",
    copyValue: "Copy the value at {path}",
  }
);
