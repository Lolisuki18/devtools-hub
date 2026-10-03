import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    textString: "Nhập văn bản (Text)",
    fileChecksum: "Kiểm tra tệp tin (File)",
    uppercase: "Chữ hoa (HEX)",
    inputText: "Văn bản đầu vào:",
    characters: "ký tự",
    enterOrPasteTextTo: "Nhập hoặc dán chuỗi văn bản cần tính mã băm...",
    dragDropAFileHere: "Kéo và thả tệp tin vào đây hoặc nhấn để chọn",
    checksumCalculatedEntirelyInBrowser: "Tính checksum 100% trong bộ nhớ trình duyệt, không tải tệp lên máy chủ.",
    hmacModeKeyedHash: "Chế độ HMAC (Mã xác thực có khóa bí mật)",
    cryptographicHashes: "Kết quả mã băm (Cryptographic Hashes)",
    copiedHashToClipboard: "Đã sao chép mã {keyName} vào clipboard",
    copyHash: "Sao chép mã {algorithm}",
  },
  {
    textString: "Text String",
    fileChecksum: "File Checksum",
    uppercase: "Uppercase",
    inputText: "Input text:",
    characters: "characters",
    enterOrPasteTextTo: "Enter or paste text to compute hashes...",
    dragDropAFileHere: "Drag & drop a file here, or click to browse",
    checksumCalculatedEntirelyInBrowser: "Checksum calculated entirely in-browser memory without server upload.",
    hmacModeKeyedHash: "HMAC Mode (Keyed-Hash)",
    cryptographicHashes: "Cryptographic Hashes",
    copiedHashToClipboard: "Copied {keyName} hash to clipboard",
    copyHash: "Copy {algorithm} hash",
  }
);
