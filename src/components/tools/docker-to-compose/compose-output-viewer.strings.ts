import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    cannotDownloadFile: "Không thể tải tệp tin.",
    services: "dịch vụ",
    lines: "dòng",
    chars: "ký tự",
    download: "Tải về",
    copied: "Đã sao chép!",
    copy: "Sao chép",
    cannotConvertDockerCommand: "Không thể chuyển đổi lệnh Docker",
    pasteADockerRunCommand: "Dán lệnh 'docker run' vào khung bên trái để tự động tạo file docker-compose.yml.",
    downloaded: "Đã tải về {filename}",
  },
  {
    cannotDownloadFile: "Cannot download file.",
    services: "services",
    lines: "lines",
    chars: "chars",
    download: "Download",
    copied: "Copied!",
    copy: "Copy",
    cannotConvertDockerCommand: "Cannot convert Docker command",
    pasteADockerRunCommand: "Paste a 'docker run' command on the left to generate docker-compose.yml.",
    downloaded: "Downloaded {filename}",
  }
);
