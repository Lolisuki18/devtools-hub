import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Chuyển đổi SVG sang React Component",
    description:
      "Dán mã SVG, nhận ngay component React/TSX có kiểu dữ liệu đầy đủ - xử lý hoàn toàn trên trình duyệt.",
    inputLabel: "Mã SVG đầu vào",
    paste: "Dán",
    dropHint: "Hoặc kéo-thả tệp .svg vào đây",
    typescript: "TypeScript (Thêm interface props)",
    reactNative: "React Native (react-native-svg)",
    stripXmlns: "Xóa XML namespace (xmlns)",
    componentName: "Tên Component",
    onlySvgFilesAreSupported: "Chỉ hỗ trợ tệp .svg",
    failedToReadFile: "Không thể đọc tệp",
    pastedSvgFromClipboard: "Đã dán SVG từ clipboard",
    lines: "dòng",
    syntaxError: "Lỗi cú pháp",
    converted: "Đã chuyển đổi",
    loaded: "Đã tải {name}",
  },
  {
    title: "SVG to React Component",
    description:
      "Paste SVG markup and get a fully typed React/TSX component - fully processed in your browser.",
    inputLabel: "Raw SVG input",
    paste: "Paste",
    dropHint: "or drag & drop a .svg file here",
    typescript: "TypeScript (add props interface)",
    reactNative: "React Native (react-native-svg)",
    stripXmlns: "Strip XML namespace (xmlns)",
    componentName: "Component name",
    onlySvgFilesAreSupported: "Only .svg files are supported",
    failedToReadFile: "Failed to read file",
    pastedSvgFromClipboard: "Pasted SVG from clipboard",
    lines: "lines",
    syntaxError: "Syntax error",
    converted: "Converted",
    loaded: "Loaded {name}",
  },
);
