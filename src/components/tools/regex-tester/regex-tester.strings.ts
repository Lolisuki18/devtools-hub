import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    lines: "dòng",
    globalFlagGIsOff: "Cờ g (Global) đang tắt — Regex chỉ dừng lại ở kết quả đầu tiên.",
    turnOnG: "Bật cờ g ngay",
    timedOut: "Biểu thức chạy quá {sec} giây nên đã bị dừng. Thường do backtracking quá mức, ví dụ (a+)+$. Hãy đơn giản hóa mẫu hoặc rút ngắn văn bản.",
    globalFlagGIsOff2: "Cờ g (Global) chưa bật: Biểu thức chỉ tìm 1 kết quả đầu tiên.",
    enableGFlag: "Bật cờ g để quét toàn bộ",
    checkRegex: "Hãy kiểm tra lại biểu thức hoặc cờ /flags của bạn.",
    matchN: "Khớp #{n}",
    position: "Vị trí: [{from} – {to}] ({len} ký tự)",
    copiedShort: "Đã chép",
    copyShort: "Chép",
    emptyValue: "rỗng (\"\")",
  },
  {
    lines: "lines",
    globalFlagGIsOff: "Global flag (g) is off — Regex will only match the first occurrence.",
    turnOnG: "Turn on 'g'",
    timedOut: "The expression ran for more than {sec} s and was stopped. This is usually excessive backtracking, for example (a+)+$. Simplify the pattern or shorten the text.",
    globalFlagGIsOff2: "Global flag (g) is off: Regex only matched the first occurrence.",
    enableGFlag: "Enable 'g' flag",
    checkRegex: "Check your expression or /flags again.",
    matchN: "Match #{n}",
    position: "Position: [{from} – {to}] ({len} chars)",
    copiedShort: "Copied",
    copyShort: "Copy",
    emptyValue: "empty (\"\")",
  }
);
