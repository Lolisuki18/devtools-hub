import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    cannotDownloadFile: "Không thể tải tệp tin.",
    tables: "bảng",
    columns: "cột",
    lines: "dòng",
    downloadSql: "Tải về .sql",
    copied: "Đã sao chép!",
    copySql: "Sao chép SQL",
    cannotGenerateSqlFromEntity: "Không thể tạo mã SQL từ Entity",
    pasteACEntityClass: "Dán lớp C# Entity vào khung bên trái để sinh câu lệnh PostgreSQL CREATE TABLE.",
    downloaded: "Đã tải về {filename}",
  },
  {
    cannotDownloadFile: "Cannot download file.",
    tables: "tables",
    columns: "columns",
    lines: "lines",
    downloadSql: "Download .sql",
    copied: "Copied!",
    copySql: "Copy SQL",
    cannotGenerateSqlFromEntity: "Cannot generate SQL from Entity",
    pasteACEntityClass: "Paste a C# Entity class on the left to generate PostgreSQL CREATE TABLE statements.",
    downloaded: "Downloaded {filename}",
  }
);
