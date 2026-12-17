import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    downloaded: "Đã tải xuống {filename}",
    downloadFailed: "Không thể tải xuống tệp mã nguồn.",
    generating: "Đang sinh mã...",
    stats: "{lines} dòng • {chars} ký tự",
    downloadTitle: "Tải xuống {name}",
    download: "Tải về",
    copied: "Đã sao chép",
    copy: "Sao chép",
    errorTitle: "Không thể sinh mã nguồn",
    empty: "Nhập hoặc dán chuỗi JSON ở khung bên trái để tự động tạo mã nguồn.",
  },
  {
    downloaded: "Downloaded {filename}",
    downloadFailed: "Could not download the source file.",
    generating: "Generating code...",
    stats: "{lines} lines • {chars} characters",
    downloadTitle: "Download {name}",
    download: "Download",
    copied: "Copied",
    copy: "Copy",
    errorTitle: "Could not generate source code",
    empty: "Type or paste JSON in the left panel to generate source code automatically.",
  }
);
