import type { ToolId } from "@/lib/tools-registry";

export type Language = "vi" | "en";

export interface Dictionary {
  common: {
    dashboard: string;
    searchTools: string;
    search: string;
    github: string;
    comingSoon: string;
    input: string;
    output: string;
    copy: string;
    clear: string;
    chars: string;
    empty: string;
    copiedToast: string;
    copyErrorToast: string;
    download: string;
    downloaded: string;
    downloadErrorToast: string;
    fileLoaded: string;
    fileNotText: string;
    fileTooLarge: string;
    dropFile: string;
    docsPrefix: string;
    about: string;
    privacy: string;
    terms: string;
    useSample: string;
  };
  categories: {
    All: string;
    Data: string;
    Encoding: string;
    Text: string;
    Design: string;
    Security: string;
    AI: string;
  };
  home: {
    subtitle: string;
    statsTools: string;
    statsOffline: string;
    statsTypeSafe: string;
    searchPlaceholder: string;
    noToolsFound: (query: string) => string;
    badgeLive: string;
    h1Suffix: string;
    toolsHeading: string;
    allTools: string;
    showingCount: (count: number, total: number) => string;
    clearSearch: string;
    searchShortcutHint: string;
    quickStatsTitle: string;
    quickStatsLocal: string;
    quickStatsPrivacy: string;
    quickStatsShortcut: string;
    quickStatsShortcutHint: string;
  };
  tools: Record<ToolId, { title: string; description: string }>;
  pagination: {
    previous: string;
    next: string;
    page: string;
    of: string;
    itemsPerPage: string;
    all: string;
    showing: (start: number, end: number, total: number) => string;
  };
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
  markdownEditor: {
    editor: string;
    preview: string;
    placeholder: string;
    words: string;
  };
  regexTester: {
    patternPlaceholder: string;
    testStringPlaceholder: string;
    replacePlaceholder: string;
    flags: string;
    matchesTab: string;
    replaceTab: string;
    cheatSheetTab: string;
    matchCount: (count: number) => string;
    noMatches: string;
    invalidRegex: string;
    validRegex: string;
    substitution: string;
    substitutedOutput: string;
    insertSample: string;
    clear: string;
    copyMatches: string;
    copyReplaced: string;
    group: string;
    index: string;
    presets: string;
    applyPreset: string;
    explanationTab: string;
    captureGroups: string;
    fullMatch: string;
    copyGroup: string;
    noExplanation: string;
  };
  textDiffChecker: {
    swap: string;
    loadSample: string;
    clearBoth: string;
    copyResult: string;
    copiedUnified: string;
    originalTitle: string;
    modifiedTitle: string;
    originalPlaceholder: string;
    modifiedPlaceholder: string;
    viewSplit: string;
    viewUnified: string;
    granularityLines: string;
    granularityWords: string;
    granularityChars: string;
    ignoreWhitespace: string;
    caseSensitive: string;
    tabEdit: string;
    tabDiff: string;
    lines: string;
  };
  jwtDecoder: {
    encodedToken: string;
    tokenPlaceholder: string;
    header: string;
    payload: string;
    signature: string;
    claimsBreakdown: string;
    verifySignature: string;
    secretPlaceholder: string;
    secretBase64: string;
    signatureVerified: string;
    signatureInvalid: string;
    signatureEmpty: string;
    signatureUnsupported: string;
    expired: string;
    active: string;
    noExp: string;
    loadSample: string;
    copyPayload: string;
    copyToken: string;
    copiedPayloadToast: string;
    copiedTokenToast: string;
    invalidToken: string;
    pasteToken: string;
    clear: string;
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
    input: "Đầu vào",
    output: "Đầu ra",
    copy: "Sao chép",
    clear: "Xóa",
    chars: "ký tự",
    empty: "Trống",
    copiedToast: "Đã sao chép vào clipboard",
    copyErrorToast: "Không thể sao chép vào clipboard",
    download: "Tải về",
    downloaded: "Đã tải về",
    downloadErrorToast: "Không thể tải tệp xuống",
    fileLoaded: "Đã nạp tệp",
    fileNotText: "Tệp này không phải văn bản",
    fileTooLarge: "Tệp quá lớn (tối đa 5 MB)",
    dropFile: "Thả tệp để nạp nội dung",
    docsPrefix: "Tài liệu &",
    about: "Giới thiệu",
    privacy: "Chính sách bảo mật",
    terms: "Điều khoản dịch vụ",
    useSample: "Dùng ví dụ",
  },
  categories: {
    All: "Tất cả",
    Data: "Dữ liệu",
    Encoding: "Mã hóa",
    Text: "Văn bản",
    Design: "Thiết kế",
    Security: "Bảo mật",
    AI: "Trí tuệ nhân tạo (AI)",
  },
  home: {
    subtitle:
      "Bộ công cụ tập trung dành cho lập trình viên. Chọn một công cụ để bắt đầu — mọi thứ đều chạy ngay trên trình duyệt của bạn.",
    statsTools: "Công cụ",
    statsOffline: "Chạy offline",
    statsTypeSafe: "Strict Mode",
    searchPlaceholder: "Tìm công cụ theo tên hoặc mô tả...",
    noToolsFound: (query: string) => `Không tìm thấy công cụ nào khớp với "${query}".`,
    badgeLive: "Sẵn sàng hoạt động",
    h1Suffix: "Bộ công cụ lập trình online miễn phí",
    toolsHeading: "Tất cả công cụ lập trình",
    allTools: "Tất cả công cụ",
    showingCount: (count: number, total: number) => `Hiển thị ${count}/${total} công cụ`,
    clearSearch: "Xóa bộ lọc",
    searchShortcutHint: "Nhấn phím / để tìm kiếm nhanh",
    quickStatsTitle: "Môi trường bảo mật",
    quickStatsLocal: "Chạy 100% trên trình duyệt",
    quickStatsPrivacy: "Không gửi dữ liệu ra ngoài",
    quickStatsShortcut: "Nhấn ⌘K để mở menu lệnh",
    quickStatsShortcutHint: "Phím tắt ⌘1–0 hoặc ⌘K để mở nhanh công cụ",
  },
  tools: {
    "json-formatter": {
      title: "Kiểm tra JSON",
      description:
        "Phân tích, kiểm tra và khám phá JSON thô dưới dạng cây thu gọn, tô màu theo kiểu dữ liệu.",
    },
    "base64-url-encoder": {
      title: "Mã hóa Base64",
      description: "Mã hóa hoặc giải mã văn bản giữa dạng thô, Base64 và URL-encoded.",
    },
    "markdown-editor": {
      title: "Markdown Editor",
      description:
        "Viết Markdown chuẩn GitHub với bản xem trước trực tiếp, có tô màu cú pháp.",
    },
    "regex-tester": {
      title: "Kiểm tra Regex",
      description:
        "Thử nghiệm biểu thức chính quy trên văn bản mẫu với highlight kết quả trực tiếp.",
    },
    "text-diff-checker": {
      title: "So sánh văn bản",
      description:
        "So sánh hai đoạn văn bản và làm nổi bật phần thêm, xóa và thay đổi.",
    },
    "jwt-decoder": {
      title: "Giải mã JWT",
      description:
        "Giải mã, kiểm tra phần header, payload và chữ ký của JSON Web Token.",
    },
    "json-to-code": {
      title: "Chuyển JSON sang Code",
      description:
        "Sinh kiểu dữ liệu TypeScript, C#, Java, Dart từ JSON.",
    },
    "curl-to-code": {
      title: "Chuyển cURL sang Code",
      description:
        "Chuyển đổi lệnh cURL thành mã gọi API cho JavaScript (Fetch, Axios), C# HttpClient, Dart và Python.",
    },
    "uuid-hash-generator": {
      title: "UUID / ULID & Hash",
      description:
        "Tạo UUID v4/v7, ULID và tính toán mã băm SHA-256, MD5.",
    },
    "json-to-zod": {
      title: "JSON sang Schema Validation",
      description:
        "Tự động sinh schema Zod & Yup từ JSON với suy luận thông minh email, URL, UUID, datetime.",
    },
    "shadcn-theme": {
      title: "Trình tạo Theme shadcn/ui",
      description:
        "Chọn một màu chủ đạo, tự động sinh trọn bộ biến CSS HSL cho theme shadcn/ui (Light & Dark) với độ tương phản chuẩn WCAG.",
    },
    "framer-spring": {
      title: "Trình xem vật lý Spring (Framer Motion)",
      description:
        "Tinh chỉnh trực quan stiffness, damping, mass của spring animation và sao chép ngay mã React chính xác.",
    },
    "css-to-tailwind": {
      title: "Chuyển đổi CSS sang Tailwind",
      description:
        "Dán CSS thuần, nhận ngay class Tailwind CSS tương ứng — xử lý hoàn toàn trên trình duyệt.",
    },
    "cron-visualizer": {
      title: "Trình mô phỏng lịch Cron",
      description:
        "Dịch biểu thức Cron sang ngôn ngữ tự nhiên và tính thời điểm chạy kế tiếp — không nhầm lẫn múi giờ.",
    },
    "svg-to-tsx": {
      title: "Chuyển đổi SVG sang React Component",
      description:
        "Dán mã SVG, nhận ngay component React/TSX có kiểu dữ liệu đầy đủ — xử lý hoàn toàn trên trình duyệt.",
    },
    "open-graph-previewer": {
      title: "Trình xem trước Open Graph & SEO",
      description:
        "Nhập metadata, xem ngay link hiển thị trên Google, Facebook, Twitter và lấy sẵn code Next.js Metadata.",
    },
    "docker-to-compose": {
      title: "Docker Run sang Compose",
      description:
        "Chuyển đổi lệnh docker run CLI thành file docker-compose.yml hoàn chỉnh, hỗ trợ đa dịch vụ, volume và mạng.",
    },
    "csp-builder": {
      title: "Trình tạo Content Security Policy (CSP)",
      description:
        "Xây dựng chính sách bảo mật CSP trực quan, ngăn chặn XSS & Clickjacking, xuất code Next.js và Header HTTP.",
    },
    "ef-core-to-sql": {
      title: "C# EF Core sang PostgreSQL DDL",
      description:
        "Chuyển đổi lớp C# POCO với EF Core Data Annotations thành câu lệnh SQL CREATE TABLE cho PostgreSQL.",
    },
    "embeddings-similarity": {
      title: "Embeddings & So sánh Cosine (AI)",
      description:
        "Trích xuất vector ngữ nghĩa 384 chiều và đo độ tương đồng Cosine bằng mô hình Transformer all-MiniLM-L6-v2 chạy 100% trên trình duyệt qua WebAssembly.",
    },
    "ai-tokenizer": {
      title: "Đếm Token AI & Tính chi phí API",
      description:
        "Đếm token thời gian thực (o200k_base, cl100k_base), trực quan hóa tách từ và tính toán chi phí API cho GPT-4o, Claude 3.5 và Gemini 1.5.",
    },
    "image-ocr": {
      title: "Trích xuất chữ từ ảnh (OCR)",
      description:
        "Nhận dạng chữ viết từ hình ảnh, ảnh chụp màn hình và tài liệu 100% trên trình duyệt qua WebAssembly Tesseract.js, bảo mật tuyệt đối.",
    },
    "sql-explain-visualizer": {
      title: "Trực quan hóa PostgreSQL EXPLAIN",
      description:
        "Phân tích kế hoạch thực thi EXPLAIN (JSON/Text) của PostgreSQL, vẽ sơ đồ cây phân cấp, cảnh báo điểm nghẽn và đưa ra gợi ý tối ưu hóa chỉ mục.",
    },
    "jwt-security-audit": {
      title: "Kiểm toán bảo mật JWT & Chữ ký số",
      description:
        "Kiểm toán cấu hình JSON Web Token phòng thủ, phát hiện lỗ hổng alg: none, kiểm tra hạn dùng, rò rỉ dữ liệu và xác thực chữ ký HMAC-SHA256 với Web Crypto API.",
    },
    "db-pk-calculator": {
      title: "Máy tính Lưu trữ Primary Key & B-Tree",
      description:
        "So sánh dung lượng đĩa, độ sâu B-Tree và nguy cơ phân mảnh Page Splitting giữa BIGINT, UUID v7, ULID và UUID v4 trên PostgreSQL và MySQL InnoDB.",
    },
    "pqc-playground": {
      title: "Sân chơi Mật mã Kháng Lượng tử (PQC)",
      description:
        "Mô phỏng và thực thi trực tiếp chuẩn NIST FIPS 203 (ML-KEM / Kyber) và FIPS 204 (ML-DSA / Dilithium), so sánh kích thước khóa và phân mảnh gói tin TCP MTU.",
    },
    "timestamp-converter": {
      title: "Chuyển đổi Unix Timestamp",
      description:
        "Đổi timestamp (giây/mili giây/micro giây) sang ngày giờ và ngược lại, theo múi giờ bạn chọn — xử lý hoàn toàn trên trình duyệt.",
    },
    "contrast-checker": {
      title: "Kiểm tra độ tương phản WCAG",
      description:
        "Kiểm tra tỉ lệ tương phản giữa màu chữ và màu nền theo chuẩn WCAG 2.x (AA / AAA), kèm gợi ý màu đạt chuẩn.",
    },
    "data-format-converter": {
      title: "Chuyển đổi JSON ↔ YAML ↔ TOML",
      description:
        "Chuyển đổi qua lại giữa JSON, YAML và TOML ngay trên trình duyệt — dữ liệu không rời khỏi máy bạn.",
    },
    "image-compressor": {
      title: "Nén ảnh WebP / AVIF",
      description:
        "Nén và đổi định dạng ảnh sang WebP, AVIF, JPEG hoặc PNG bằng canvas ngay trên trình duyệt — ảnh không bao giờ được tải lên.",
    },
    "http-reference": {
      title: "Tra cứu HTTP Status & Header",
      description:
        "Tra cứu nhanh ý nghĩa mã trạng thái HTTP và các header thường gặp, có ví dụ và sao chép một chạm.",
    },
    "url-parser": {
      title: "Phân tích & tạo URL",
      description:
        "Tách URL thành các thành phần, chỉnh sửa query string bằng bảng và mã hóa/giải mã chuỗi ngay trên trình duyệt.",
    },
    "json-diff": {
      title: "So sánh JSON theo cấu trúc",
      description:
        "So sánh hai JSON theo khóa và giá trị, bỏ qua thứ tự khóa và định dạng, liệt kê chính xác đường dẫn thêm/xóa/sửa.",
    },
    "unit-converter": {
      title: "Đổi số, dung lượng & màu",
      description:
        "Đổi hệ cơ số (BIN/OCT/DEC/HEX), dung lượng (KB↔KiB) và màu (HEX/RGB/HSL/OKLCH) tức thì, chính xác tuyệt đối.",
    },
    "cron-generator": {
      title: "Tạo biểu thức Cron",
      description:
        "Chọn lịch chạy bằng giao diện trực quan, nhận biểu thức Cron cùng diễn giải và các lần chạy kế tiếp.",
    },
    "chmod-calculator": {
      title: "Máy tính quyền chmod",
      description:
        "Chọn quyền bằng ô tick, đổi qua lại giữa số bát phân (755) và ký hiệu (rwxr-xr-x), sinh sẵn lệnh chmod.",
    },
    "image-base64": {
      title: "Ảnh ↔ Base64",
      description:
        "Chuyển ảnh sang Base64/Data URI và ngược lại, ngay trong trình duyệt",
    },
    "sql-formatter": {
      title: "Định dạng SQL",
      description:
        "Làm đẹp hoặc nén câu lệnh SQL cho nhiều hệ quản trị CSDL",
    },
    "password-generator": {
      title: "Tạo mật khẩu & passphrase",
      description:
        "Sinh mật khẩu mạnh bằng bộ sinh số ngẫu nhiên mật mã của trình duyệt",
    },
    "json-schema-validator": {
      title: "Kiểm tra JSON Schema",
      description:
        "Kiểm tra dữ liệu JSON theo JSON Schema và chỉ ra từng lỗi kèm đường dẫn",
    },
    "case-converter": {
      title: "Đổi kiểu chữ",
      description:
        "Chuyển văn bản giữa camelCase, snake_case, kebab-case, PascalCase và nhiều kiểu khác",
    },
    "json-path-tester": {
      title: "Thử JSONPath",
      description:
        "Truy vấn JSON bằng biểu thức JSONPath và xem ngay kết quả cùng đường dẫn",
    },
    "pem-decoder": {
      title: "Giải mã PEM / chứng chỉ",
      description:
        "Đọc chứng chỉ X.509 dạng PEM: chủ thể, hạn dùng, SAN, khóa công khai và vân tay",
    },
    "qr-code-generator": {
      title: "Tạo mã QR",
      description:
        "Tạo mã QR cho văn bản, liên kết, Wi-Fi, email hoặc số điện thoại và tải về dạng SVG/PNG",
    },
    "qr-code-reader": {
      title: "Đọc mã QR",
      description:
        "Đọc mã QR từ ảnh tải lên hoặc dán, nhận diện liên kết, Wi-Fi, email, điện thoại",
    },
    "hmac-generator": {
      title: "Tạo HMAC",
      description:
        "Tính và kiểm tra HMAC (SHA-1/256/384/512) cho webhook, API chữ ký; khóa dạng văn bản, hex hoặc base64",
    },
    "totp-generator": {
      title: "Mã TOTP 2FA",
      description:
        "Tạo mã xác thực một lần (RFC 6238) từ secret base32 hoặc liên kết otpauth, để thử luồng 2FA",
    },
    "base-converter": {
      title: "Chuyển cơ số",
      description:
        "Chuyển số nguyên giữa hệ 2, 8, 10, 16 và mọi cơ số 2-36, hỗ trợ số rất lớn và bù hai",
    },
    "slug-maker": {
      title: "Tạo slug URL",
      description:
        "Biến tiêu đề (kể cả tiếng Việt có dấu) thành slug sạch cho URL, tên tệp và id, tùy chọn dấu nối và độ dài",
    },
    "text-stats": {
      title: "Đếm từ & ký tự",
      description:
        "Đếm ký tự, từ, câu, dòng, byte UTF-8 và ước tính thời gian đọc cho văn bản; có sắp xếp và loại dòng trùng",
    },
    "rsa-ecdsa-key-generator": {
      title: "Tạo khóa RSA / ECDSA",
      description:
        "Sinh cặp khóa RSA, ECDSA, Ed25519 ngay trong trình duyệt bằng WebCrypto, xuất PEM hoặc JWK.",
    },
    "gitignore-generator": {
      title: "Tạo .gitignore",
      description:
        "Ghép file .gitignore từ các mẫu cho ngôn ngữ, framework, IDE và hệ điều hành.",
    },
    "fetch-to-curl": {
      title: "Chuyển fetch sang cURL",
      description:
        "Chuyển lệnh fetch() của JavaScript về lệnh cURL để chạy trong terminal hoặc chia sẻ.",
    },
    "html-entity-unicode": {
      title: "HTML entity / Unicode escape",
      description:
        "Mã hóa và giải mã HTML entity, escape Unicode (\\uXXXX, \\u{...}, %uXXXX) và CSS escape.",
    },
    "id-toolkit": {
      title: "Công cụ ID (NanoID, KSUID, ULID)",
      description:
        "Tạo NanoID và KSUID, soi một ID bất kỳ (UUID, ULID, KSUID, ObjectId, Snowflake) để biết loại và thời điểm tạo.",
    },
    "color-converter": {
      title: "Đổi màu & Tailwind gần nhất",
      description:
        "Đổi màu giữa HEX, RGB, HSL, OKLCH và tìm sắc Tailwind v4 gần nhất.",
    },
    "cidr-calculator": {
      title: "Máy tính CIDR / Subnet",
      description:
        "Tính dải địa chỉ, mặt nạ, broadcast và số host của IPv4/IPv6 CIDR; kiểm tra IP có nằm trong dải và chia nhỏ subnet.",
    },
    "json-csv-converter": {
      title: "JSON ↔ CSV",
      description:
        "Đổi qua lại giữa mảng JSON và CSV, hỗ trợ dấu phân cách, ngoặc kép và lồng nhau",
    },
    "env-json-converter": {
      title: ".env ↔ JSON",
      description:
        "Đổi tệp .env sang JSON và ngược lại, hiểu ngoặc kép, export, chú thích và nội suy biến",
    },
    "jwt-diff": {
      title: "So sánh JWT",
      description:
        "So sánh Header và Payload của hai JWT: claim thêm, bớt, đổi, chênh lệch thời gian exp/iat/nbf và chữ ký",
    },
    "env-diff": {
      title: "So sánh .env",
      description:
        "So sánh hai tệp .env: biến thêm, bớt, đổi giá trị, giá trị rỗng; che giá trị mặc định để không lộ bí mật",
    },
    "pipeline-builder": {
      title: "Chuỗi xử lý văn bản",
      description:
        "Nối nhiều bước (Base64, URL, JSON, YAML, JWT, sắp xếp dòng...) thành một chuỗi, xem kết quả từng bước và lưu lại để dùng lại",
    },
    // @new-tool-vi
  },
  pagination: {
    previous: "Trước",
    next: "Sau",
    page: "Trang",
    of: "trên",
    itemsPerPage: "Mỗi trang",
    all: "Tất cả",
    showing: (start: number, end: number, total: number) =>
      `Hiển thị ${start}–${end} trong ${total} công cụ`,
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
  markdownEditor: {
    editor: "Soạn thảo",
    preview: "Xem trước",
    placeholder: "Nhập Markdown ở đây...",
    words: "từ",
  },
  regexTester: {
    patternPlaceholder: "Nhập biểu thức chính quy (ví dụ: [a-z0-9]+)...",
    testStringPlaceholder: "Dán hoặc nhập văn bản mẫu cần kiểm tra tại đây...",
    replacePlaceholder: "Nhập chuỗi thay thế (hỗ trợ $1, $2, $&)...",
    flags: "Cờ kiểm tra",
    matchesTab: "Kết quả khớp",
    replaceTab: "Thay thế",
    cheatSheetTab: "Mẫu có sẵn",
    matchCount: (count: number) => `${count} kết quả khớp`,
    noMatches: "Không tìm thấy kết quả khớp nào",
    invalidRegex: "Biểu thức không hợp lệ",
    validRegex: "Biểu thức hợp lệ",
    substitution: "Thay thế văn bản",
    substitutedOutput: "Kết quả sau khi thay thế",
    insertSample: "Chèn mẫu thử",
    clear: "Xóa hết",
    copyMatches: "Sao chép kết quả",
    copyReplaced: "Sao chép văn bản thay thế",
    group: "Nhóm",
    index: "Vị trí",
    presets: "Mẫu regex thường dùng",
    applyPreset: "Sử dụng mẫu",
    explanationTab: "Giải thích",
    captureGroups: "Nhóm bắt (Capture Groups)",
    fullMatch: "Khớp toàn bộ",
    copyGroup: "Sao chép giá trị nhóm",
    noExplanation: "Nhập một biểu thức chính quy hợp lệ để xem phân tích ý nghĩa từng thành phần.",
  },
  textDiffChecker: {
    swap: "Hoán đổi vị trí",
    loadSample: "Chèn mẫu thử",
    clearBoth: "Xóa hết",
    copyResult: "Sao chép kết quả",
    copiedUnified: "Đã sao chép Unified Diff vào clipboard",
    originalTitle: "Văn bản gốc (Original)",
    modifiedTitle: "Văn bản đã sửa (Modified)",
    originalPlaceholder: "Nhập hoặc dán văn bản gốc vào đây...",
    modifiedPlaceholder: "Nhập hoặc dán văn bản đã sửa đổi vào đây...",
    viewSplit: "Song song",
    viewUnified: "Hợp nhất",
    granularityLines: "Từng dòng",
    granularityWords: "Từng từ",
    granularityChars: "Từng ký tự",
    ignoreWhitespace: "Bỏ qua khoảng trắng",
    caseSensitive: "Phân biệt hoa/thường",
    tabEdit: "Soạn thảo",
    tabDiff: "Xem kết quả so sánh",
    lines: "dòng",
  },
  jwtDecoder: {
    encodedToken: "Mã JWT đã mã hóa",
    tokenPlaceholder: "Dán chuỗi JWT (Header.Payload.Signature) vào đây...",
    header: "Tiêu đề (Header)",
    payload: "Dữ liệu (Payload - Claims)",
    signature: "Chữ ký (Signature)",
    claimsBreakdown: "Chi tiết Claims",
    verifySignature: "Xác thực chữ ký HMAC",
    secretPlaceholder: "Nhập secret key (vd: your-256-bit-secret)...",
    secretBase64: "Secret được mã hóa dạng Base64",
    signatureVerified: "Chữ ký hợp lệ",
    signatureInvalid: "Chữ ký không khớp",
    signatureEmpty: "Nhập secret để kiểm tra",
    signatureUnsupported: "Chỉ hỗ trợ xác thực trực tiếp thuật toán đối xứng HMAC (HS256/384/512)",
    expired: "Đã hết hạn",
    active: "Còn hiệu lực",
    noExp: "Không có exp",
    loadSample: "Chèn mẫu thử",
    copyPayload: "Sao chép Payload",
    copyToken: "Sao chép Token",
    copiedPayloadToast: "Đã sao chép Payload JSON vào clipboard",
    copiedTokenToast: "Đã sao chép chuỗi JWT vào clipboard",
    invalidToken: "Token không đúng định dạng",
    pasteToken: "Dán từ clipboard",
    clear: "Xóa hết",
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
    input: "Input",
    output: "Output",
    copy: "Copy",
    clear: "Clear",
    chars: "chars",
    empty: "Empty",
    copiedToast: "Copied to clipboard",
    copyErrorToast: "Could not copy to clipboard",
    download: "Download",
    downloaded: "Downloaded",
    downloadErrorToast: "Could not download the file",
    fileLoaded: "Loaded file",
    fileNotText: "This file is not text",
    fileTooLarge: "File too large (5 MB max)",
    dropFile: "Drop a file to load its content",
    docsPrefix: "Docs &",
    about: "About",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    useSample: "Use example",
  },
  categories: {
    All: "All",
    Data: "Data",
    Encoding: "Encoding",
    Text: "Text",
    Design: "Design",
    Security: "Security",
    AI: "AI & Machine Learning",
  },
  home: {
    subtitle:
      "A centralized collection of utilities for developers. Pick a tool to get started—everything runs locally in your browser.",
    statsTools: "Tools",
    statsOffline: "100% Offline",
    statsTypeSafe: "Strict TS",
    searchPlaceholder: "Search tools by name or description...",
    noToolsFound: (query: string) => `No tools match "${query}".`,
    badgeLive: "Client-side workspace",
    h1Suffix: "Free online developer tools",
    toolsHeading: "All developer tools",
    allTools: "All Tools",
    showingCount: (count: number, total: number) => `Showing ${count} of ${total} tools`,
    clearSearch: "Clear filter",
    searchShortcutHint: "Press / to search quickly",
    quickStatsTitle: "Secure Environment",
    quickStatsLocal: "Runs 100% locally in browser",
    quickStatsPrivacy: "Zero external network telemetry",
    quickStatsShortcut: "Press ⌘K for instant command menu",
    quickStatsShortcutHint: "Shortcuts ⌘1–0 or ⌘K to quick launch",
  },
  tools: {
    "json-formatter": {
      title: "JSON Formatter",
      description:
        "Parse, validate, and explore raw JSON in a collapsible, color-coded tree view.",
    },
    "base64-url-encoder": {
      title: "Base64 / URL Encoder",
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
    "jwt-decoder": {
      title: "JWT Decoder",
      description:
        "Decode, inspect and verify header, payload, and signature of JSON Web Tokens.",
    },
    "json-to-code": {
      title: "JSON to Code",
      description:
        "Generate TypeScript, C#, Java, and Dart models from JSON.",
    },
    "curl-to-code": {
      title: "cURL to Code",
      description:
        "Convert cURL commands to API request code for JavaScript (Fetch, Axios), C# HttpClient, Dart, and Python.",
    },
    "uuid-hash-generator": {
      title: "UUID / ULID & Hash",
      description:
        "Generate UUID v4/v7, ULID and compute cryptographic hashes (SHA-256, MD5).",
    },
    "json-to-zod": {
      title: "JSON to Validation Schema",
      description:
        "Auto-generate strict Zod & Yup schemas from JSON with smart email, URL, UUID & datetime inference.",
    },
    "shadcn-theme": {
      title: "shadcn/ui Theme Builder",
      description:
        "Pick a primary color and generate a full shadcn/ui HSL theme (Light & Dark) with WCAG-guaranteed contrast.",
    },
    "framer-spring": {
      title: "Framer Motion Spring Visualizer",
      description:
        "Visually tune spring stiffness, damping, and mass, then copy the exact React code.",
    },
    "css-to-tailwind": {
      title: "CSS to Tailwind Converter",
      description:
        "Paste raw CSS and instantly get the equivalent Tailwind utility classes — fully client-side.",
    },
    "cron-visualizer": {
      title: "Cron Expression Visualizer",
      description:
        "Translate cron expressions to plain language and compute upcoming run times — without timezone confusion.",
    },
    "svg-to-tsx": {
      title: "SVG to React Component",
      description:
        "Paste SVG markup and get a fully typed React/TSX component — fully processed in your browser.",
    },
    "open-graph-previewer": {
      title: "Open Graph & SEO Previewer",
      description:
        "Preview how your link looks on Google, Facebook, and Twitter, and get ready-to-use Next.js Metadata code.",
    },
    "docker-to-compose": {
      title: "Docker Run to Compose",
      description:
        "Convert complex docker run CLI commands into clean, production-ready docker-compose.yml files.",
    },
    "csp-builder": {
      title: "Content Security Policy (CSP) Builder",
      description:
        "Visually generate secure Content Security Policy headers, preventing XSS and clickjacking attacks.",
    },
    "ef-core-to-sql": {
      title: "C# EF Core to PostgreSQL DDL",
      description:
        "Convert C# POCO classes with EF Core Data Annotations into production-ready PostgreSQL CREATE TABLE DDL.",
    },
    "embeddings-similarity": {
      title: "Local Text Embeddings & Similarity",
      description:
        "Extract 384-dimensional dense vectors and compute Cosine Similarity using all-MiniLM-L6-v2 running 100% in your browser via WebAssembly.",
    },
    "ai-tokenizer": {
      title: "AI Tokenizer & API Cost Calculator",
      description:
        "Real-time token counting (o200k_base, cl100k_base), visual token coloring, and precise API cost estimation for GPT-4o, Claude 3.5, and Gemini 1.5.",
    },
    "image-ocr": {
      title: "Client-side Image OCR",
      description:
        "Extract text from images, screenshots, and documents 100% in-browser using Tesseract.js WASM with high accuracy and complete privacy.",
    },
    "sql-explain-visualizer": {
      title: "PostgreSQL EXPLAIN Visualizer",
      description:
        "Visualize PostgreSQL EXPLAIN ANALYZE execution plans, highlight query bottlenecks, inspect buffer cache hits, and get actionable index advice.",
    },
    "jwt-security-audit": {
      title: "JWT Security Audit & Signature",
      description:
        "Defensive auditing tool for JSON Web Tokens: detect alg: none, inspect expiration, scan for sensitive data leaks, and verify HMAC-SHA256 signatures via Web Crypto API.",
    },
    "db-pk-calculator": {
      title: "Primary Key & B-Tree Storage Calculator",
      description:
        "Compare storage footprint, B-Tree depth, and page split fragmentation across BIGINT, UUID v7, ULID, and UUID v4 on PostgreSQL and MySQL InnoDB.",
    },
    "pqc-playground": {
      title: "Post-Quantum Cryptography Playground",
      description:
        "Simulate and run NIST FIPS 203 (ML-KEM / Kyber) and FIPS 204 (ML-DSA / Dilithium) 100% in-browser, with classical size comparison and MTU packet fragmentation analysis.",
    },
    "timestamp-converter": {
      title: "Unix Timestamp Converter",
      description:
        "Convert Unix timestamps (seconds/ms/µs) to dates and back, in the timezone you choose — fully processed in your browser.",
    },
    "contrast-checker": {
      title: "WCAG Contrast Checker",
      description:
        "Check the contrast ratio between text and background colours against WCAG 2.x (AA / AAA), with a compliant colour suggestion.",
    },
    "data-format-converter": {
      title: "JSON ↔ YAML ↔ TOML Converter",
      description:
        "Convert between JSON, YAML and TOML right in your browser — your data never leaves your device.",
    },
    "image-compressor": {
      title: "WebP / AVIF Image Compressor",
      description:
        "Compress and convert images to WebP, AVIF, JPEG or PNG with canvas in your browser — images are never uploaded.",
    },
    "http-reference": {
      title: "HTTP Status & Header Reference",
      description:
        "Quickly look up HTTP status codes and common headers, with examples and one-click copy.",
    },
    "url-parser": {
      title: "URL Parser & Builder",
      description:
        "Break a URL into parts, edit its query string in a table, and encode/decode strings right in your browser.",
    },
    "json-diff": {
      title: "Structural JSON Diff",
      description:
        "Compare two JSON documents by key and value, ignoring key order and formatting, with exact added/removed/changed paths.",
    },
    "unit-converter": {
      title: "Number, Byte & Colour Converter",
      description:
        "Convert number bases (BIN/OCT/DEC/HEX), byte sizes (KB↔KiB) and colours (HEX/RGB/HSL/OKLCH) instantly and exactly.",
    },
    "cron-generator": {
      title: "Cron Expression Generator",
      description:
        "Pick a schedule visually and get the cron expression, a plain-language summary and the next runs.",
    },
    "chmod-calculator": {
      title: "chmod Permission Calculator",
      description:
        "Tick permissions, convert between octal (755) and symbolic (rwxr-xr-x), and get a ready-to-run chmod command.",
    },
    "image-base64": {
      title: "Image ↔ Base64",
      description:
        "Convert images to Base64 / data URIs and back, entirely in your browser",
    },
    "sql-formatter": {
      title: "SQL Formatter",
      description:
        "Beautify or minify SQL for many database dialects",
    },
    "password-generator": {
      title: "Password & Passphrase Generator",
      description:
        "Generate strong passwords with the browser's cryptographic random generator",
    },
    "json-schema-validator": {
      title: "JSON Schema Validator",
      description:
        "Validate JSON data against a JSON Schema and list every error with its path",
    },
    "case-converter": {
      title: "Case Converter",
      description:
        "Convert text between camelCase, snake_case, kebab-case, PascalCase and more",
    },
    "json-path-tester": {
      title: "JSONPath Tester",
      description:
        "Query JSON with JSONPath expressions and see matches with their paths",
    },
    "pem-decoder": {
      title: "PEM & Certificate Decoder",
      description:
        "Inspect PEM X.509 certificates: subject, validity, SANs, public key and fingerprints",
    },
    "qr-code-generator": {
      title: "QR Code Generator",
      description:
        "Create QR codes for text, links, Wi-Fi, email or phone numbers and download SVG/PNG",
    },
    "qr-code-reader": {
      title: "QR Code Reader",
      description:
        "Read QR codes from an uploaded or pasted image and recognise links, Wi-Fi, email and phone",
    },
    "hmac-generator": {
      title: "HMAC Generator",
      description:
        "Compute and verify HMAC (SHA-1/256/384/512) for webhooks and signed APIs; text, hex or base64 keys",
    },
    "totp-generator": {
      title: "TOTP Generator",
      description:
        "Generate one-time codes (RFC 6238) from a base32 secret or otpauth link to test 2FA flows",
    },
    "base-converter": {
      title: "Number Base Converter",
      description:
        "Convert integers between bases 2, 8, 10, 16 and any base 2-36, with big numbers and two's complement",
    },
    "slug-maker": {
      title: "Slug Maker",
      description:
        "Turn titles (including accented text) into clean slugs for URLs, file names and ids, with separator and length options",
    },
    "text-stats": {
      title: "Text Statistics",
      description:
        "Count characters, words, sentences, lines and UTF-8 bytes with reading time; plus sort and de-duplicate lines",
    },
    "rsa-ecdsa-key-generator": {
      title: "RSA / ECDSA Key Generator",
      description:
        "Generate RSA, ECDSA and Ed25519 key pairs in the browser with WebCrypto, export PEM or JWK.",
    },
    "gitignore-generator": {
      title: ".gitignore Generator",
      description:
        "Combine a .gitignore from templates for languages, frameworks, IDEs and operating systems.",
    },
    "fetch-to-curl": {
      title: "fetch to cURL",
      description:
        "Convert a JavaScript fetch() call back to a cURL command for the terminal or for sharing.",
    },
    "html-entity-unicode": {
      title: "HTML entity / Unicode escape",
      description:
        "Encode and decode HTML entities, Unicode escapes (\\uXXXX, \\u{...}, %uXXXX) and CSS escapes.",
    },
    "id-toolkit": {
      title: "ID Toolkit (NanoID, KSUID, ULID)",
      description:
        "Generate NanoID and KSUID, and inspect any ID (UUID, ULID, KSUID, ObjectId, Snowflake) for its type and creation time.",
    },
    "color-converter": {
      title: "Color Converter & Nearest Tailwind",
      description:
        "Convert colors between HEX, RGB, HSL and OKLCH and find the nearest Tailwind v4 shade.",
    },
    "cidr-calculator": {
      title: "CIDR / Subnet Calculator",
      description:
        "Work out the address range, mask, broadcast and host count of an IPv4/IPv6 CIDR, test whether an IP is inside it and split it into subnets.",
    },
    "json-csv-converter": {
      title: "JSON ↔ CSV Converter",
      description:
        "Convert between JSON arrays and CSV with delimiters, quoting and nested fields",
    },
    "env-json-converter": {
      title: ".env ↔ JSON Converter",
      description:
        "Convert .env files to JSON and back, with quotes, export, comments and variable interpolation",
    },
    "jwt-diff": {
      title: "JWT Diff",
      description:
        "Compare the header and payload of two JWTs: added, removed and changed claims, exp/iat/nbf time differences and the signature",
    },
    "env-diff": {
      title: ".env Diff",
      description:
        "Compare two .env files: added, removed and changed variables and empty values, with values masked by default so secrets stay hidden",
    },
    "pipeline-builder": {
      title: "Text Pipeline",
      description:
        "Chain several steps (Base64, URL, JSON, YAML, JWT, sort lines...) into one pipeline, see every intermediate result and save it for reuse",
    },
    // @new-tool-en
  },
  pagination: {
    previous: "Previous",
    next: "Next",
    page: "Page",
    of: "of",
    itemsPerPage: "Per page",
    all: "All",
    showing: (start: number, end: number, total: number) =>
      `Showing ${start}–${end} of ${total} tools`,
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
  markdownEditor: {
    editor: "Editor",
    preview: "Preview",
    placeholder: "Type Markdown here...",
    words: "words",
  },
  regexTester: {
    patternPlaceholder: "Enter regex pattern (e.g. [a-z0-9]+)...",
    testStringPlaceholder: "Paste or enter test string to match against here...",
    replacePlaceholder: "Enter replacement string (supports $1, $2, $&)...",
    flags: "Flags",
    matchesTab: "Matches",
    replaceTab: "Replace",
    cheatSheetTab: "Presets",
    matchCount: (count: number) => `${count} match${count === 1 ? "" : "es"}`,
    noMatches: "No matches found",
    invalidRegex: "Invalid regex",
    validRegex: "Valid regex",
    substitution: "Text Substitution",
    substitutedOutput: "Substituted Result",
    insertSample: "Insert sample",
    clear: "Clear all",
    copyMatches: "Copy matches",
    copyReplaced: "Copy replaced text",
    group: "Group",
    index: "Index",
    presets: "Common presets",
    applyPreset: "Apply preset",
    explanationTab: "Explanation",
    captureGroups: "Capture Groups",
    fullMatch: "Full Match",
    copyGroup: "Copy group value",
    noExplanation: "Enter a valid regular expression pattern to see detailed explanation of each token.",
  },
  textDiffChecker: {
    swap: "Swap Sides",
    loadSample: "Load Sample",
    clearBoth: "Clear Both",
    copyResult: "Copy Diff",
    copiedUnified: "Copied Unified Diff to clipboard",
    originalTitle: "Original Text",
    modifiedTitle: "Modified Text",
    originalPlaceholder: "Enter or paste original text here...",
    modifiedPlaceholder: "Enter or paste modified text here...",
    viewSplit: "Split",
    viewUnified: "Unified",
    granularityLines: "Lines",
    granularityWords: "Words",
    granularityChars: "Chars",
    ignoreWhitespace: "Ignore whitespace",
    caseSensitive: "Case sensitive",
    tabEdit: "Edit",
    tabDiff: "Diff Result",
    lines: "lines",
  },
  jwtDecoder: {
    encodedToken: "Encoded JWT Token",
    tokenPlaceholder: "Paste JWT token (Header.Payload.Signature) here...",
    header: "Header",
    payload: "Payload (Claims)",
    signature: "Signature",
    claimsBreakdown: "Claims Breakdown",
    verifySignature: "Verify HMAC Signature",
    secretPlaceholder: "Enter secret key (e.g. your-256-bit-secret)...",
    secretBase64: "Secret is base64 encoded",
    signatureVerified: "Signature Verified",
    signatureInvalid: "Signature Mismatch",
    signatureEmpty: "Enter secret to verify",
    signatureUnsupported: "Only HMAC symmetric algorithms (HS256/384/512) are supported for verification",
    expired: "Expired",
    active: "Active",
    noExp: "No expiration",
    loadSample: "Load Sample",
    copyPayload: "Copy Payload",
    copyToken: "Copy Token",
    copiedPayloadToast: "Copied Payload JSON to clipboard",
    copiedTokenToast: "Copied JWT Token to clipboard",
    invalidToken: "Invalid JWT format",
    pasteToken: "Paste from clipboard",
    clear: "Clear all",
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
