import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    lines: "dòng",
    globalFlagGIsOff:
      "Cờ g (Global) đang tắt - Regex chỉ dừng lại ở kết quả đầu tiên.",
    turnOnG: "Bật cờ g ngay",
    globalFlagGIsOff2:
      "Cờ g (Global) chưa bật: Biểu thức chỉ tìm 1 kết quả đầu tiên.",
    enableGFlag: "Bật cờ g để quét toàn bộ",
  },
  {
    lines: "lines",
    globalFlagGIsOff:
      "Global flag (g) is off - Regex will only match the first occurrence.",
    turnOnG: "Turn on 'g'",
    globalFlagGIsOff2:
      "Global flag (g) is off: Regex only matched the first occurrence.",
    enableGFlag: "Enable 'g' flag",
  },
);
