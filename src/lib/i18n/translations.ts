export type Language = "vi" | "en";

export interface Dictionary {
  common: {
    dashboard: string;
    searchTools: string;
    search: string;
    github: string;
    comingSoon: string;
    new: string;
    input: string;
    output: string;
    copy: string;
    clear: string;
    chars: string;
    empty: string;
    copiedToast: string;
    copyErrorToast: string;
  };
  categories: {
    All: string;
    Data: string;
    Encoding: string;
    Text: string;
  };
  home: {
    subtitle: string;
    statsTools: string;
    statsOffline: string;
    statsTypeSafe: string;
    searchPlaceholder: string;
    noToolsFound: (query: string) => string;
  };
  tools: Record<
    | "json-formatter"
    | "base64-url-encoder"
    | "markdown-editor"
    | "regex-tester"
    | "text-diff-checker",
    { title: string; description: string }
  >;
  jsonFormatter: {
    format: string;
    formatErrorToast: string;
    pasteHere: string;
    pasteToSeeOutput: string;
    invalidJson: string;
    line: string;
    column: string;
    validStatus: string;
    invalidStatus: string;
    unparsedStatus: string;
    lines: string;
    largeInputWarning: string;
    parseNow: string;
  };
  base64UrlEncoder: {
    modeBase64: string;
    modeUrl: string;
    encode: string;
    decode: string;
    swap: string;
    inputPlaceholderEncode: string;
    inputPlaceholderDecode: string;
    outputPlaceholder: string;
    invalidBase64: string;
    invalidUrl: string;
    successStatus: string;
    errorStatus: string;
  };
  theme: {
    toggleLabel: string;
    light: string;
    dark: string;
    system: string;
  };
  language: {
    toggleLabel: string;
    vietnamese: string;
    english: string;
  };
  commandPalette: {
    inputPlaceholder: string;
    empty: string;
    navigate: string;
  };
  toolPlaceholder: {
    comingSoon: string;
  };
  errorBoundary: {
    title: string;
    description: string;
    tryAgain: string;
  };
}

const vi: Dictionary = {
  common: {
    dashboard: "Bảng điều khiển",
    searchTools: "Tìm công cụ...",
    search: "Tìm kiếm",
    github: "GitHub",
    comingSoon: "Sắp ra mắt",
    new: "Mới",
    input: "Đầu vào",
    output: "Đầu ra",
    copy: "Sao chép",
    clear: "Xóa",
    chars: "ký tự",
    empty: "Trống",
    copiedToast: "Đã sao chép vào clipboard",
    copyErrorToast: "Không thể sao chép vào clipboard",
  },
  categories: {
    All: "Tất cả",
    Data: "Dữ liệu",
    Encoding: "Mã hóa",
    Text: "Văn bản",
  },
  home: {
    subtitle:
      "Bộ công cụ tập trung dành cho lập trình viên. Chọn một công cụ để bắt đầu — mọi thứ đều chạy ngay trên trình duyệt của bạn.",
    statsTools: "Công cụ",
    statsOffline: "Chạy offline",
    statsTypeSafe: "An toàn kiểu dữ liệu",
    searchPlaceholder: "Tìm công cụ theo tên hoặc mô tả...",
    noToolsFound: (query: string) => `Không tìm thấy công cụ nào khớp với "${query}".`,
  },
  tools: {
    "json-formatter": {
      title: "Định dạng & Kiểm tra JSON",
      description:
        "Phân tích, kiểm tra và khám phá JSON thô dưới dạng cây thu gọn, tô màu theo kiểu dữ liệu.",
    },
    "base64-url-encoder": {
      title: "Mã hóa / Giải mã Base64 & URL",
      description: "Mã hóa hoặc giải mã văn bản giữa dạng thô, Base64 và URL-encoded.",
    },
    "markdown-editor": {
      title: "Trình soạn thảo Markdown",
      description:
        "Viết Markdown chuẩn GitHub với bản xem trước trực tiếp, có tô màu cú pháp.",
    },
    "regex-tester": {
      title: "Kiểm tra biểu thức chính quy",
      description:
        "Thử nghiệm biểu thức chính quy trên văn bản mẫu với highlight kết quả trực tiếp.",
    },
    "text-diff-checker": {
      title: "So sánh văn bản",
      description:
        "So sánh hai đoạn văn bản và làm nổi bật phần thêm, xóa và thay đổi.",
    },
  },
  jsonFormatter: {
    format: "Định dạng",
    formatErrorToast: "Không thể định dạng JSON không hợp lệ",
    pasteHere: "Dán JSON thô vào đây...",
    pasteToSeeOutput: "Dán JSON vào bên trái để xem kết quả ở đây.",
    invalidJson: "JSON không hợp lệ",
    line: "Dòng",
    column: "Cột",
    validStatus: "JSON hợp lệ",
    invalidStatus: "JSON không hợp lệ",
    unparsedStatus: "Chưa phân tích",
    lines: "dòng",
    largeInputWarning:
      "Dữ liệu đầu vào lớn hơn 2MB. Đã tắt phân tích tự động để tránh làm treo trình duyệt.",
    parseNow: "Phân tích ngay",
  },
  base64UrlEncoder: {
    modeBase64: "Base64",
    modeUrl: "URL",
    encode: "Mã hóa",
    decode: "Giải mã",
    swap: "Hoán đổi",
    inputPlaceholderEncode: "Nhập văn bản cần mã hóa...",
    inputPlaceholderDecode: "Dán chuỗi đã mã hóa để giải mã...",
    outputPlaceholder: "Kết quả sẽ hiển thị ở đây...",
    invalidBase64: "Chuỗi Base64 không hợp lệ, không thể giải mã.",
    invalidUrl: "Chuỗi URL-encoded không hợp lệ, không thể giải mã.",
    successStatus: "Thành công",
    errorStatus: "Lỗi",
  },
  theme: {
    toggleLabel: "Đổi giao diện",
    light: "Sáng",
    dark: "Tối",
    system: "Hệ thống",
  },
  language: {
    toggleLabel: "Đổi ngôn ngữ",
    vietnamese: "Tiếng Việt",
    english: "Tiếng Anh",
  },
  commandPalette: {
    inputPlaceholder: "Tìm công cụ...",
    empty: "Không tìm thấy công cụ nào.",
    navigate: "Điều hướng",
  },
  toolPlaceholder: {
    comingSoon: "Sắp ra mắt",
  },
  errorBoundary: {
    title: "Đã có lỗi xảy ra",
    description:
      "Công cụ này gặp lỗi không mong muốn, có thể do dữ liệu đầu vào không hợp lệ hoặc quá phức tạp.",
    tryAgain: "Thử lại",
  },
};

const en: Dictionary = {
  common: {
    dashboard: "Dashboard",
    searchTools: "Search tools...",
    search: "Search",
    github: "GitHub",
    comingSoon: "Coming soon",
    new: "New",
    input: "Input",
    output: "Output",
    copy: "Copy",
    clear: "Clear",
    chars: "chars",
    empty: "Empty",
    copiedToast: "Copied to clipboard",
    copyErrorToast: "Could not copy to clipboard",
  },
  categories: {
    All: "All",
    Data: "Data",
    Encoding: "Encoding",
    Text: "Text",
  },
  home: {
    subtitle:
      "A centralized collection of utilities for developers. Pick a tool to get started—everything runs locally in your browser.",
    statsTools: "Tools",
    statsOffline: "Offline-ready",
    statsTypeSafe: "Type-safe",
    searchPlaceholder: "Search tools by name or description...",
    noToolsFound: (query: string) => `No tools match "${query}".`,
  },
  tools: {
    "json-formatter": {
      title: "JSON Formatter & Validator",
      description:
        "Parse, validate, and explore raw JSON in a collapsible, color-coded tree view.",
    },
    "base64-url-encoder": {
      title: "Base64 / URL Encoder & Decoder",
      description:
        "Encode or decode text between raw, Base64, and URL-encoded formats.",
    },
    "markdown-editor": {
      title: "Markdown Editor",
      description:
        "Write GitHub-flavored Markdown with a live, syntax-highlighted preview.",
    },
    "regex-tester": {
      title: "Regex Tester",
      description:
        "Test regular expressions against sample text with live match highlighting.",
    },
    "text-diff-checker": {
      title: "Text Diff Checker",
      description:
        "Compare two blocks of text and highlight additions, removals, and changes.",
    },
  },
  jsonFormatter: {
    format: "Format",
    formatErrorToast: "Can't format invalid JSON",
    pasteHere: "Paste raw JSON here...",
    pasteToSeeOutput: "Paste some JSON on the left to see it here.",
    invalidJson: "Invalid JSON",
    line: "Line",
    column: "Column",
    validStatus: "Valid JSON",
    invalidStatus: "Invalid JSON",
    unparsedStatus: "Unparsed",
    lines: "lines",
    largeInputWarning:
      "This input is larger than 2MB. Real-time parsing is disabled to avoid blocking the browser.",
    parseNow: "Parse now",
  },
  base64UrlEncoder: {
    modeBase64: "Base64",
    modeUrl: "URL",
    encode: "Encode",
    decode: "Decode",
    swap: "Swap",
    inputPlaceholderEncode: "Enter text to encode...",
    inputPlaceholderDecode: "Paste encoded text to decode...",
    outputPlaceholder: "Result will appear here...",
    invalidBase64: "Invalid Base64 string, can't decode.",
    invalidUrl: "Invalid URL-encoded string, can't decode.",
    successStatus: "Success",
    errorStatus: "Error",
  },
  theme: {
    toggleLabel: "Toggle theme",
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  language: {
    toggleLabel: "Toggle language",
    vietnamese: "Vietnamese",
    english: "English",
  },
  commandPalette: {
    inputPlaceholder: "Search tools...",
    empty: "No tool found.",
    navigate: "Navigate",
  },
  toolPlaceholder: {
    comingSoon: "Coming soon",
  },
  errorBoundary: {
    title: "Something went wrong",
    description:
      "This tool ran into an unexpected error, possibly from malformed or overly complex input.",
    tryAgain: "Try again",
  },
};

export const dictionaries: Record<Language, Dictionary> = { vi, en };
