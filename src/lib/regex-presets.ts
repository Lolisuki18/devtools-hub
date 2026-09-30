export interface RegexPreset {
  id: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  pattern: string;
  flags: string;
  sampleText: string;
  replacePattern?: string;
}

export const REGEX_PRESETS: RegexPreset[] = [
  {
    id: "email",
    titleVi: "Địa chỉ Email",
    titleEn: "Email Address",
    descriptionVi: "Tìm và xác thực định dạng email tiêu chuẩn",
    descriptionEn: "Match and validate standard email addresses",
    pattern: "([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+)\\.([a-zA-Z]{2,})",
    flags: "gi",
    sampleText: `Liên hệ với chúng tôi qua leninh2004@gmail.com hoặc contact@example.com và support@devtools-hub.dev.
Địa chỉ không hợp lệ: test@, @domain.com, hello@world.`,
    replacePattern: "[$&]",
  },
  {
    id: "url",
    titleVi: "Đường dẫn URL / Web link",
    titleEn: "URL / Web Links",
    descriptionVi: "Khớp các liên kết http/https đầy đủ",
    descriptionEn: "Match http/https web URLs",
    pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*",
    flags: "gi",
    sampleText: `Truy cập https://github.com/Lolisuki18/devtools-hub hoặc https://nextjs.org để xem tài liệu.
Môi trường dev: http://localhost:3000/regex-tester.`,
    replacePattern: '<a href="$&">Link</a>',
  },
  {
    id: "phone-vn",
    titleVi: "Số điện thoại Việt Nam",
    titleEn: "Vietnam Phone Number",
    descriptionVi:
      "Đầu số 10 số của các nhà mạng Viettel, Vina, Mobi (+84 hoặc 0)",
    descriptionEn: "Vietnam 10-digit mobile numbers with 0 or +84 prefix",
    pattern: "(?:\\+84|0)(?:3[2-9]|5[689]|7[06-9]|8[1-5]|9[0-9])[0-9]{7}",
    flags: "g",
    sampleText: `Hotline 1: 0912345678, CSKH: +84987654321.
Số bàn: 02438255555, Số nước ngoài: +1-555-0199.`,
    replacePattern: "📞 $&",
  },
  {
    id: "ipv4",
    titleVi: "Địa chỉ IPv4",
    titleEn: "IPv4 Address",
    descriptionVi: "Tìm địa chỉ IP 4 octet từ 0.0.0.0 đến 255.255.255.255",
    descriptionEn: "Match IPv4 addresses with 4 octets",
    pattern:
      "\\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\b",
    flags: "g",
    sampleText: `Server host: 192.168.1.1, Gateway: 10.0.0.1, DNS: 8.8.8.8.
IP sai: 999.999.999.999, 256.1.1.1.`,
    replacePattern: "IP[$&]",
  },
  {
    id: "date-iso",
    titleVi: "Ngày tháng (YYYY-MM-DD)",
    titleEn: "ISO Date (YYYY-MM-DD)",
    descriptionVi: "Định dạng ngày chuẩn ISO 8601",
    descriptionEn: "Standard ISO 8601 date format",
    pattern: "\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b",
    flags: "g",
    sampleText: `Ngày bắt đầu: 2026-09-30, Hạn chót: 2026-12-31, Cập nhật: 2026-10-15.
Ngày sai: 2026-13-40, 26-1-1.`,
    replacePattern: "$3/$2/$1",
  },
  {
    id: "hex-color",
    titleVi: "Mã màu Hex (#RGB / #RRGGBB)",
    titleEn: "Hex Color Code",
    descriptionVi: "Mã màu Hex 3 hoặc 6 ký tự kèm dấu #",
    descriptionEn: "3 or 6 hex digits color code with hash",
    pattern: "#(?:[0-9a-fA-F]{3}){1,2}\\b",
    flags: "gi",
    sampleText: `Color primary: #10b981, background: #0f172a, white: #fff, black: #000000.
Invalid: #12345, #xyz.`,
    replacePattern: "rgb-color($&)",
  },
  {
    id: "uuid-v4",
    titleVi: "Chuỗi UUID v4",
    titleEn: "UUID v4",
    descriptionVi: "Chuỗi định danh duy nhất chuẩn UUID v4",
    descriptionEn: "Universally unique identifier version 4",
    pattern:
      "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}",
    flags: "gi",
    sampleText: `Request ID: 123e4567-e89b-42d3-a456-426614174000
Session ID: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d`,
    replacePattern: "id:$&",
  },
  {
    id: "slug",
    titleVi: "Chuỗi URL Slug",
    titleEn: "URL Slug / Kebab-case",
    descriptionVi: "Chuỗi ký tự viết thường và dấu gạch ngang",
    descriptionEn: "Lowercase alphanumeric string with hyphens",
    pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    flags: "gm",
    sampleText: `devtools-hub
regex-tester
clean-code-123
Invalid_Slug_1
not a valid slug!`,
    replacePattern: "slug:$&",
  },
];
