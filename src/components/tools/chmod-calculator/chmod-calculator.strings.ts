import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Máy tính quyền chmod",
    description:
      "Chọn quyền bằng ô tick, đổi qua lại giữa số bát phân (755) và ký hiệu (rwxr-xr-x), sinh sẵn lệnh chmod.",
    special: "Bit đặc biệt",
    octalLabel: "Dạng bát phân",
    symbolicLabel: "Dạng ký hiệu",
    command: "Lệnh",
    pathLabel: "Đường dẫn",
    recursive: "Đệ quy (-R)",
    presets: "Mẫu thường dùng",
    copy: "Sao chép",
    invalid: "Không hợp lệ",
    ownerU: "Chủ sở hữu (u)",
    groupG: "Nhóm (g)",
    othersO: "Người khác (o)",
    readR4: "Đọc (r) 4",
    writeW2: "Ghi (w) 2",
    executeX1: "Thực thi (x) 1",
    othersCanWriteAnyoneOn:
      "Người khác có quyền ghi - bất kỳ ai trên máy cũng sửa được tệp này.",
    setuidSetgidRunsTheProgram:
      "setuid/setgid chạy chương trình với quyền của chủ sở hữu/nhóm - chỉ dùng khi thật sự cần.",
    theOwnerCanTRead:
      "Chủ sở hữu không đọc được nhưng nhóm/người khác thì được - cấu hình bất thường.",
    stickyBitOnADirectory:
      "Sticky bit trên thư mục: chỉ chủ tệp mới xóa/đổi tên được tệp của mình (như /tmp).",
  },
  {
    title: "chmod Permission Calculator",
    description:
      "Tick permissions, convert between octal (755) and symbolic (rwxr-xr-x), and get a ready-to-run chmod command.",
    special: "Special bits",
    octalLabel: "Octal",
    symbolicLabel: "Symbolic",
    command: "Command",
    pathLabel: "Path",
    recursive: "Recursive (-R)",
    presets: "Common modes",
    copy: "Copy",
    invalid: "Invalid",
    ownerU: "Owner (u)",
    groupG: "Group (g)",
    othersO: "Others (o)",
    readR4: "Read (r) 4",
    writeW2: "Write (w) 2",
    executeX1: "Execute (x) 1",
    othersCanWriteAnyoneOn:
      "Others can write - anyone on the system can modify this file.",
    setuidSetgidRunsTheProgram:
      "setuid/setgid runs the program with the owner's/group's privileges - only use when truly needed.",
    theOwnerCanTRead:
      "The owner can't read but group/others can - an unusual setup.",
    stickyBitOnADirectory:
      "Sticky bit on a directory: only a file's owner can delete or rename it (like /tmp).",
  },
);
