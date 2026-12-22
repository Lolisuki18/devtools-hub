import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    hideToken: "Ẩn token để bảo mật khi livestream",
    showToken: "Hiện toàn bộ token",
    tokenCopied: "Đã sao chép token vào clipboard",
    copyToken: "Sao chép token",
    insecure: "Bỏ qua kiểm tra chứng chỉ SSL (-k / --insecure)",
    redirects: "Tự động đi theo chuyển hướng (-L / --location)",
    file: "tệp",
    activeParams: "{count} đang bật",
    addParam: "Thêm param",
    noParams: "Không có query parameters. Nhấn \"Thêm param\" để bổ sung tham số URL.",
    disableParam: "Tắt param này",
    enableParam: "Bật param này",
    deleteParam: "Xóa tham số này",
    collapse: "Thu gọn",
    viewBody: "Xem nội dung",
  },
  {
    hideToken: "Hide the token (safe for livestreams)",
    showToken: "Show the full token",
    tokenCopied: "Token copied to the clipboard",
    copyToken: "Copy token",
    insecure: "Skip SSL certificate verification (-k / --insecure)",
    redirects: "Follows redirects (-L / --location)",
    file: "file",
    activeParams: "{count} enabled",
    addParam: "Add param",
    noParams: "No query parameters. Click \"Add param\" to add a URL parameter.",
    disableParam: "Disable this param",
    enableParam: "Enable this param",
    deleteParam: "Delete this parameter",
    collapse: "Collapse",
    viewBody: "View content",
  }
);
