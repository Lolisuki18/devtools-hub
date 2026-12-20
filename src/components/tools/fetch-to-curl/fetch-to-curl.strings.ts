import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Chuyển fetch sang cURL",
    description: "Chuyển lệnh fetch() của JavaScript về lệnh cURL để chạy trong terminal hoặc chia sẻ.",
    input: "Lệnh fetch()",
    inputPlaceholder: 'fetch("https://api.example.com", { method: "POST", body: JSON.stringify({ a: 1 }) })',
    output: "Lệnh cURL",
    emptyOutput: "Dán một lệnh fetch() để xem cURL tương ứng.",
    error: "Không đọc được lệnh: {message} (vị trí {position})",
    ignored: "Các tùy chọn không có trong cURL nên được bỏ qua: {list}.",
    note: "Công cụ chỉ đọc giá trị viết thẳng (chuỗi, số, object, JSON.stringify, URLSearchParams, Headers), không chạy mã. Biến và hàm cần được thay bằng giá trị thật.",
  },
  {
    title: "fetch to cURL",
    description: "Convert a JavaScript fetch() call back to a cURL command for the terminal or for sharing.",
    input: "fetch() call",
    inputPlaceholder: 'fetch("https://api.example.com", { method: "POST", body: JSON.stringify({ a: 1 }) })',
    output: "cURL command",
    emptyOutput: "Paste a fetch() call to see the matching cURL command.",
    error: "Could not read the call: {message} (at position {position})",
    ignored: "Options with no cURL equivalent were skipped: {list}.",
    note: "Only literal values are read (strings, numbers, objects, JSON.stringify, URLSearchParams, Headers); no code is executed. Replace variables and function calls with real values.",
  }
);
