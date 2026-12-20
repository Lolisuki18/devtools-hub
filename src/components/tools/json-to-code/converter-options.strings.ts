import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    declaration: "Khai báo:",
    structure: "Kiểu cấu trúc:",
    optionalAll: "Bật Optional (? all fields)",
    camelCase: "Quy ước camelCase (orderId)",
    pascalCase: "Quy ước PascalCase (OrderId)",
    jackson: "Kèm Jackson Converter",
    plainClass: "Chỉ Class thuần",
    nullSafety: "Null-safety mặc định",
  },
  {
    declaration: "Declaration:",
    structure: "Structure type:",
    optionalAll: "Make all fields optional (?)",
    camelCase: "camelCase naming (orderId)",
    pascalCase: "PascalCase naming (OrderId)",
    jackson: "Include Jackson converter",
    plainClass: "Plain classes only",
    nullSafety: "Null safety by default",
  }
);
