import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    cannotDownloadFile: "Không thể tải tệp tin.",
    generating: "Đang tạo...",
    lines: "dòng",
    chars: "ký tự",
    download: "Tải về",
    copied: "Đã sao chép!",
    copy: "Sao chép",
    cannotGenerateSchema: "Không thể tạo schema",
    pasteJsonOnTheLeft: "Dán JSON vào khung bên trái để tự động tạo schema validation.",
    downloaded: "Đã tải về {filename}",
  },
  {
    cannotDownloadFile: "Cannot download file.",
    generating: "Generating...",
    lines: "lines",
    chars: "chars",
    download: "Download",
    copied: "Copied!",
    copy: "Copy",
    cannotGenerateSchema: "Cannot generate schema",
    pasteJsonOnTheLeft: "Paste JSON on the left to automatically generate a validation schema.",
    downloaded: "Downloaded {filename}",
  }
);
