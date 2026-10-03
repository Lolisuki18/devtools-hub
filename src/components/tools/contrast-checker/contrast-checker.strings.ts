import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Kiểm tra độ tương phản WCAG",
    description:
      "Kiểm tra tỉ lệ tương phản giữa màu chữ và màu nền theo chuẩn WCAG 2.x (AA / AAA).",
    fg: "Màu chữ (Foreground)",
    bg: "Màu nền (Background)",
    ratio: "Tỉ lệ tương phản",
    invalid: "Màu không hợp lệ - thử #RRGGBB, rgb(), hsl() hoặc tên màu.",
    normal: "Chữ thường",
    large: "Chữ lớn (≥ 24px hoặc ≥ 18.66px đậm)",
    ui: "Thành phần giao diện & đồ họa",
    swap: "Đổi chỗ",
    suggest: "Gợi ý màu chữ đạt AA",
    previewTitle: "Xem trước",
    sampleLarge: "Tiêu đề lớn mẫu",
    sampleBody:
      "Đây là đoạn văn bản mẫu để bạn cảm nhận độ dễ đọc của cặp màu này trên giao diện thực tế.",
    applied: "Đã áp dụng màu gợi ý",
    fail: "Không đạt",
  },
  {
    title: "WCAG Contrast Checker",
    description:
      "Check the contrast ratio between text and background colours against WCAG 2.x (AA / AAA).",
    fg: "Text colour (Foreground)",
    bg: "Background colour",
    ratio: "Contrast ratio",
    invalid: "Invalid colour - try #RRGGBB, rgb(), hsl() or a colour name.",
    normal: "Normal text",
    large: "Large text (≥ 24px or ≥ 18.66px bold)",
    ui: "UI components & graphics",
    swap: "Swap",
    suggest: "Suggest AA text colour",
    previewTitle: "Preview",
    sampleLarge: "Large heading sample",
    sampleBody:
      "This is a sample paragraph so you can judge how readable this colour pair is in a real interface.",
    applied: "Suggested colour applied",
    fail: "Fail",
  },
);
