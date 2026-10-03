import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Chuyển đổi JSON ↔ YAML ↔ TOML",
    description:
      "Chuyển đổi qua lại giữa JSON, YAML và TOML ngay trên trình duyệt - không gửi dữ liệu đi đâu.",
    from: "Định dạng nguồn",
    to: "Định dạng đích",
    input: "Đầu vào",
    output: "Kết quả",
    swap: "Đổi chiều",
    sample: "Dữ liệu mẫu",
    indent: "Thụt lề",
    copy: "Sao chép",
    download: "Tải xuống",
    parseError: "Lỗi phân tích cú pháp",
    sameFormat:
      "Định dạng nguồn và đích giống nhau - nội dung chỉ được định dạng lại.",
    valid: "Hợp lệ",
  },
  {
    title: "JSON ↔ YAML ↔ TOML Converter",
    description:
      "Convert between JSON, YAML and TOML right in your browser - nothing is uploaded.",
    from: "Source format",
    to: "Target format",
    input: "Input",
    output: "Output",
    swap: "Swap",
    sample: "Sample",
    indent: "Indent",
    copy: "Copy",
    download: "Download",
    parseError: "Parse error",
    sameFormat:
      "Source and target are the same - content is just re-formatted.",
    valid: "Valid",
  },
);
