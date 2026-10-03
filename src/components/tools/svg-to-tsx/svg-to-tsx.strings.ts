import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Chuyển đổi SVG sang React Component",
    description: "Dán mã SVG, nhận ngay component React/TSX có kiểu dữ liệu đầy đủ — xử lý hoàn toàn trên trình duyệt.",
    inputLabel: "Mã SVG đầu vào",
    paste: "Dán",
    dropHint: "Hoặc kéo-thả tệp .svg vào đây",
    typescript: "TypeScript (Thêm interface props)",
    reactNative: "React Native (react-native-svg)",
    stripXmlns: "Xóa XML namespace (xmlns)",
    componentName: "Tên Component",
  },
  {
    title: "SVG to React Component",
    description: "Paste SVG markup and get a fully typed React/TSX component — fully processed in your browser.",
    inputLabel: "Raw SVG input",
    paste: "Paste",
    dropHint: "or drag & drop a .svg file here",
    typescript: "TypeScript (add props interface)",
    reactNative: "React Native (react-native-svg)",
    stripXmlns: "Strip XML namespace (xmlns)",
    componentName: "Component name",
  }
);
