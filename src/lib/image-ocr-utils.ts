// Client-side Image OCR Utilities with Tesseract.js

export interface OCRLanguage {
  code: string;
  nameVi: string;
  nameEn: string;
  badge: string;
}

export const OCR_LANGUAGES: OCRLanguage[] = [
  {
    code: "eng+vie",
    nameVi: "Song ngữ Anh - Việt (Khuyên dùng)",
    nameEn: "English + Vietnamese (Recommended)",
    badge: "EN+VI",
  },
  {
    code: "vie",
    nameVi: "Tiếng Việt (Vietnamese)",
    nameEn: "Vietnamese",
    badge: "VI",
  },
  {
    code: "eng",
    nameVi: "Tiếng Anh & Mã nguồn (English / Code)",
    nameEn: "English & Code",
    badge: "EN",
  },
  {
    code: "jpn",
    nameVi: "Tiếng Nhật (Japanese)",
    nameEn: "Japanese",
    badge: "JA",
  },
  {
    code: "chi_sim",
    nameVi: "Tiếng Trung Giản thể (Chinese)",
    nameEn: "Chinese (Simplified)",
    badge: "ZH",
  },
  {
    code: "fra",
    nameVi: "Tiếng Pháp (French)",
    nameEn: "French",
    badge: "FR",
  },
  {
    code: "deu",
    nameVi: "Tiếng Đức (German)",
    nameEn: "German",
    badge: "DE",
  },
];

export interface OCRProgress {
  status: string;
  progress: number;
  details?: string;
}

export interface OCRResult {
  text: string;
  confidence: number;
  linesCount: number;
  wordsCount: number;
  charsCount: number;
  executionTimeMs: number;
}

export interface SampleImagePreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  language: string;
  generateDataUrl: () => string;
}

// Generate crisp test image data URLs using HTML5 Canvas
function drawCanvasImage(
  title: string,
  lines: string[],
  bg = "#ffffff",
  textColor = "#111827",
  headerColor = "#059669"
): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 100 + lines.length * 36 + 60;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border & padding
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Header Title
  ctx.font = "bold 26px sans-serif";
  ctx.fillStyle = headerColor;
  ctx.fillText(title, 40, 60);

  // Divider line
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 80);
  ctx.lineTo(canvas.width - 40, 80);
  ctx.stroke();

  // Content Lines
  ctx.font = "20px monospace";
  ctx.fillStyle = textColor;
  let y = 120;
  for (const line of lines) {
    ctx.fillText(line, 40, y);
    y += 36;
  }

  return canvas.toDataURL("image/png");
}

export const SAMPLE_PRESETS: SampleImagePreset[] = [
  {
    id: "vietnamese-receipt",
    nameVi: "Hóa đơn bán hàng Tiếng Việt",
    nameEn: "Vietnamese Retail Invoice",
    descriptionVi: "Biên lai thanh toán có dấu tiếng Việt, số tiền và địa chỉ",
    descriptionEn: "Payment invoice with Vietnamese text, numbers, and currency",
    language: "vie",
    generateDataUrl: () =>
      drawCanvasImage(
        "CỬA HÀNG CÔNG NGHỆ VERDBENCH VIỆT NAM",
        [
          "Địa chỉ: Tầng 8, Tòa nhà Innovation, Cầu Giấy, Hà Nội",
          "Số hóa đơn: DF-2026-9842 | Ngày: 01/10/2026",
          "--------------------------------------------------",
          "1. Bàn phím cơ lập trình (Brown Switch)   x1   1,650,000 đ",
          "2. Chuột công thái học Wireless (Ergonomic) x1     890,000 đ",
          "3. Cáp USB-C bọc dù Type-C 100W           x2     260,000 đ",
          "--------------------------------------------------",
          "TỔNG THANH TOÁN (ĐÃ GỒM VAT):             2,800,000 VNĐ",
          "Hình thức thanh toán: Chuyển khoản ngân hàng (QR)",
          "Xin cảm ơn quý khách và hẹn gặp lại!",
        ],
        "#ffffff",
        "#111827",
        "#047857"
      ),
  },
  {
    id: "typescript-code",
    nameVi: "Ảnh chụp mã nguồn TypeScript",
    nameEn: "TypeScript Code Snippet",
    descriptionVi: "Đoạn code TypeScript có async/await, kiểu dữ liệu và generic",
    descriptionEn: "TypeScript source snippet with async/await and types",
    language: "eng",
    generateDataUrl: () =>
      drawCanvasImage(
        "TypeScript API Client Function",
        [
          "export async function fetchUserData(userId: string): Promise<User> {",
          "    const response = await fetch(`/api/v1/users/${userId}`, {",
          "        headers: {",
          '            "Authorization": "Bearer token_secret_abc123",',
          '            "Content-Type": "application/json",',
          "        },",
          "    });",
          "    if (!response.ok) {",
          '        throw new Error(`HTTP error! status: ${response.status}`);',
          "    }",
          "    return response.json();",
          "}",
        ],
        "#0f172a",
        "#38bdf8",
        "#10b981"
      ),
  },
  {
    id: "technical-spec",
    nameVi: "Tài liệu kỹ thuật Hệ thống (Tech Spec)",
    nameEn: "System Technical Specification",
    descriptionVi: "Đoạn văn bản tài liệu kiến trúc PostgreSQL và Next.js",
    descriptionEn: "Architecture specification for PostgreSQL and Next.js",
    language: "eng+vie",
    generateDataUrl: () =>
      drawCanvasImage(
        "KIẾN TRÚC HỆ THỐNG VERDBENCH (ARCHITECTURE SPEC)",
        [
          "1. Client-Side Processing: Tất cả dữ liệu chạy trong bộ nhớ RAM trình duyệt.",
          "2. WebAssembly Engine: Tích hợp Transformers.js và Tesseract.js WASM.",
          "3. Bảo mật tuyệt đối: Không gửi payload nhạy cảm qua bất kỳ máy chủ nào.",
          "4. PostgreSQL Replication: Active streaming with zero data loss recovery.",
          "5. Status: Hệ thống hoạt động ổn định 99.99% uptime.",
        ],
        "#ffffff",
        "#1e293b",
        "#2563eb"
      ),
  },
];
