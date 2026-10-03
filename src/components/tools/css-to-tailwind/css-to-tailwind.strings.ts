import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Chuyển đổi CSS sang Tailwind",
    description:
      "Dán CSS thuần, nhận ngay class Tailwind CSS tương ứng - xử lý hoàn toàn trên trình duyệt.",
    inputLabel: "CSS đầu vào",
    paste: "Dán từ clipboard",
    placeholder: "Dán CSS vào đây (ví dụ: display: flex; padding: 16px;)...",
    warningsTitle: "Một số thuộc tính dùng arbitrary value",
    pastedCssFromClipboard: "Đã dán CSS từ clipboard",
    properties: "thuộc tính",
    classes: "class",
  },
  {
    title: "CSS to Tailwind Converter",
    description:
      "Paste raw CSS and instantly get the equivalent Tailwind utility classes - fully processed in your browser.",
    inputLabel: "Raw CSS input",
    paste: "Paste from clipboard",
    placeholder: "Paste CSS here (e.g. display: flex; padding: 16px;)...",
    warningsTitle: "Some properties fell back to arbitrary values",
    pastedCssFromClipboard: "Pasted CSS from clipboard",
    properties: "properties",
    classes: "classes",
  },
);
