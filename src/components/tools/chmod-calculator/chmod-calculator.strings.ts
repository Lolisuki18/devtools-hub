import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Máy tính quyền chmod",
    description: "Chọn quyền bằng ô tick, đổi qua lại giữa số bát phân (755) và ký hiệu (rwxr-xr-x), sinh sẵn lệnh chmod.",
    special: "Bit đặc biệt",
    octalLabel: "Dạng bát phân",
    symbolicLabel: "Dạng ký hiệu",
    command: "Lệnh",
    pathLabel: "Đường dẫn",
    recursive: "Đệ quy (-R)",
    presets: "Mẫu thường dùng",
    copy: "Sao chép",
    invalid: "Không hợp lệ",
  },
  {
    title: "chmod Permission Calculator",
    description: "Tick permissions, convert between octal (755) and symbolic (rwxr-xr-x), and get a ready-to-run chmod command.",
    special: "Special bits",
    octalLabel: "Octal",
    symbolicLabel: "Symbolic",
    command: "Command",
    pathLabel: "Path",
    recursive: "Recursive (-R)",
    presets: "Common modes",
    copy: "Copy",
    invalid: "Invalid",
  }
);
