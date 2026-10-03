import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "So sánh JSON theo cấu trúc",
    description:
      "So sánh hai JSON theo khóa và giá trị - bỏ qua thứ tự khóa, định dạng và khoảng trắng.",
    original: "JSON gốc (trái)",
    modified: "JSON mới (phải)",
    swap: "Đổi chỗ",
    arrays: "So sánh mảng",
    byIndex: "Theo vị trí",
    unordered: "Bỏ qua thứ tự",
    added: "Thêm",
    removed: "Xóa",
    changed: "Sửa",
    identical: "Hai JSON giống hệt nhau về cấu trúc và giá trị.",
    leftError: "JSON bên trái không hợp lệ",
    rightError: "JSON bên phải không hợp lệ",
    differences: "Khác biệt",
    invalidJson: "JSON không hợp lệ",
  },
  {
    title: "Structural JSON Diff",
    description:
      "Compare two JSON documents by key and value - ignoring key order, formatting and whitespace.",
    original: "Original JSON (left)",
    modified: "Modified JSON (right)",
    swap: "Swap",
    arrays: "Compare arrays",
    byIndex: "By position",
    unordered: "Ignore order",
    added: "Added",
    removed: "Removed",
    changed: "Changed",
    identical: "The two documents are structurally identical.",
    leftError: "Left JSON is invalid",
    rightError: "Right JSON is invalid",
    differences: "Differences",
    invalidJson: "Invalid JSON",
  },
);
