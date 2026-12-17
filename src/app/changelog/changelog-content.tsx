"use client";

import { useState } from "react";
import Link from "next/link";
import {
ArrowLeft,
Rocket,Bug,
Sparkles,
Shield,
Zap,
CheckCircle2,
Clock,
ChevronDown,
ChevronUp
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";

type ChangeType = "feature" | "fix" | "improvement" | "security";

interface Change {
  type: ChangeType;
  text: string;
}

interface Release {
  version: string;
  date: string;
  label?: string;
  labelVariant?: "new" | "stable";
  summary: string;
  changes: Change[];
}

const CHANGE_META: Record<
  ChangeType,
  { icon: typeof Rocket; color: string; bg: string; label: string }
> = {
  feature: {
    icon: Sparkles,
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    label: "Tính năng mới",
  },
  fix: {
    icon: Bug,
    color: "text-red-700 dark:text-red-400",
    bg: "bg-red-500/10",
    label: "Sửa lỗi",
  },
  improvement: {
    icon: Zap,
    color: "text-amber-700 dark:text-amber-400",
    bg: "bg-amber-500/10",
    label: "Cải tiến",
  },
  security: {
    icon: Shield,
    color: "text-blue-700 dark:text-blue-400",
    bg: "bg-blue-500/10",
    label: "Bảo mật",
  },
};

const RELEASES: Release[] = [
  {
    version: "v1.4.0",
    date: "17 tháng 12, 2026",
    label: "Bản cập nhật mới nhất",
    labelVariant: "new",
    summary:
      "Thêm 17 công cụ mới (chuyển kiểu chữ, JSONPath, PEM, QR, HMAC, TOTP, chuyển cơ số, tạo slug, đếm từ, tạo khóa RSA/ECDSA, .gitignore, fetch sang cURL, HTML entity/Unicode, công cụ ID, đổi màu sang Tailwind, máy tính CIDR), mở rộng JSONPath, PEM và AI Tokenizer, trang kiểm chứng quyền riêng tư, giới hạn giải nén liên kết chia sẻ và tăng độ tin cậy nhờ kiểm thử, coverage trong CI.",
    changes: [
      { type: "feature", text: "Chuyển kiểu chữ: 12 kiểu (camelCase, snake_case, kebab-case, CONSTANT_CASE, Title Case…) xử lý đúng từ viết tắt và chữ có dấu." },
      { type: "feature", text: "Thử JSONPath: trình thông dịch tự viết (không dùng eval nên chạy được dưới CSP nghiêm ngặt) hỗ trợ bộ lọc, lát cắt, duyệt đệ quy và so khớp regex." },
      { type: "feature", text: "Giải mã PEM: đọc chứng chỉ X.509 (chủ thể, nhà phát hành, hiệu lực, SAN, vân tay SHA-256/SHA-1) ngay trong trình duyệt; khóa riêng tư chỉ bị cảnh báo và không bao giờ được lưu." },
      { type: "feature", text: "Tạo mã QR và Đọc mã QR: tạo URL, văn bản, Wi-Fi, vCard; đọc ảnh bằng kéo-thả, chọn tệp hoặc dán, liên kết có giao thức lạ bị đánh dấu không an toàn. Mật khẩu Wi-Fi không vào liên kết chia sẻ hay bộ nhớ cục bộ." },
      { type: "feature", text: "Tạo HMAC: SHA-1/256/384/512 với khóa dạng văn bản, hex hoặc base64, có ô kiểm tra chữ ký webhook; kiểm chứng bằng vector RFC 2202 và RFC 4231, khóa không được lưu." },
      { type: "feature", text: "Mã TOTP 2FA: tạo mã RFC 6238 từ secret base32 hoặc liên kết otpauth://, hiện mã trước/sau và đếm ngược; kiểm chứng bằng vector RFC 4226 và RFC 6238, secret không được lưu." },
      { type: "feature", text: "Chuyển cơ số: đổi giữa hệ 2, 8, 10, 16 và mọi cơ số 2-36 với số nguyên lớn tùy ý, nhận tiền tố 0x/0b/0o, hiện dạng bù hai và đọc mẫu bit có dấu." },
      { type: "feature", text: "Tạo slug URL: bỏ dấu tiếng Việt (kể cả đ) và chữ có dấu châu Âu, chọn dấu nối, độ dài tối đa, từ bỏ qua, mỗi dòng một slug và tự đánh số khi trùng." },
      { type: "feature", text: "Đếm từ và ký tự: đếm ký tự theo cách người nhìn thấy (emoji, chữ có dấu tổ hợp), từ, câu, đoạn, byte UTF-8, thời gian đọc và nói; kèm sắp xếp, loại trùng và bỏ dòng trống." },
      { type: "feature", text: "Tạo khóa RSA / ECDSA: RSA 2048/3072/4096, ECDSA P-256/384/521 và Ed25519 bằng WebCrypto; xuất PEM, JWK và dòng OpenSSH với vân tay khớp ssh-keygen. Khóa riêng tư mặc định bị che, không lưu và không có liên kết chia sẻ." },
      { type: "feature", text: "Tạo .gitignore: hơn 30 mẫu cho ngôn ngữ, framework, IDE, hệ điều hành; tự loại dòng trùng, thêm dòng tùy chỉnh và tải về." },
      { type: "feature", text: "fetch sang cURL: đọc lệnh fetch() (kể cả Copy as fetch của DevTools) mà không chạy mã, xuất cURL được trích dẫn đúng cho shell và liệt kê các tùy chọn không có tương đương." },
      { type: "feature", text: "HTML entity / Unicode escape: 9 định dạng (HTML tên, thập phân, hex; JS, ES6, Python, %uXXXX, CSS) hai chiều, kèm bảng soi code point, UTF-16 và UTF-8." },
      { type: "feature", text: "Công cụ ID: tạo NanoID không thiên lệch (kèm ước tính xác suất trùng) và KSUID; soi UUID v1/v6/v7, ULID, KSUID, ObjectId, Snowflake để biết loại và thời điểm tạo." },
      { type: "feature", text: "Đổi màu & Tailwind gần nhất: đổi giữa HEX, RGB, HSL, OKLCH (giảm độ bão hòa khi ngoài dải sRGB) và tìm sắc Tailwind v4 gần nhất theo OKLab từ bảng màu thật của gói tailwindcss." },
      { type: "feature", text: "Máy tính CIDR / Subnet: IPv4 và IPv6, mặt nạ, broadcast, wildcard, host đầu/cuối, loại dải (riêng tư, CGNAT, link-local…), kiểm tra IP có nằm trong dải và chia subnet; đúng quy ước /31 (RFC 3021) và /32." },
      { type: "feature", text: "Mở trong…: chuyển kết quả sang công cụ liên quan (JSON sang JSONPath, JSON sang code, văn bản sang slug…); Command Palette nhận ra JWT, cURL, JSON, PEM, SQL, URL, timestamp vừa dán và mở đúng công cụ với nội dung đã điền; Ctrl+Enter chạy thao tác chính, Ctrl+Shift+Enter sao chép kết quả." },
      { type: "feature", text: "Trang Kiểm chứng quyền riêng tư: hướng dẫn dùng tab Network, đọc CSP thật của trang, thống kê yêu cầu theo nguồn và phép thử gửi dữ liệu ra ngoài bị CSP chặn." },
      { type: "improvement", text: "JSONPath hỗ trợ hàm RFC 9535 length(), count(), match(), search(), value(); Giải mã PEM đọc CSR và khóa công khai (SPKI, PKCS#1); AI Tokenizer có ước tính chi phí hàng tháng theo mức dùng và phần cache." },
      { type: "improvement", text: "Giải mã PEM đọc tệp PKCS#12 (.p12/.pfx, mã hóa PBES2/AES): kiểm tra MAC để báo sai mật khẩu, chỉ đưa chứng chỉ ra, khóa riêng tư chỉ được đếm; kiểm tra chuỗi chứng chỉ (thứ tự, hạn, CA, pathLength); pqc-playground và framer-motion-visualizer nạp thư viện nặng theo nhu cầu." },
      { type: "improvement", text: "Giải mã JWT kiểm chữ ký bằng JWK hoặc JWKS (chọn khóa theo kid; RS, PS, ES256/384); JSONPath chỉ vị trí lỗi bằng dấu ^ kèm ví dụ hợp lệ; trang chủ có mục Dùng gần đây; bảng rộng cuộn ngang được kèm bóng gợi ý trên điện thoại; xuất/nhập cài đặt gồm cả tùy chọn từng công cụ và trạng thái thanh bên." },
      { type: "improvement", text: "Phần xem trước Markdown (khoảng 350 KB) chỉ được tải khi cần; tách thêm Text Diff, DB PK Calculator và EF Core to SQL thành các tệp nhỏ." },
      { type: "security", text: "Liên kết chia sẻ giờ giới hạn dung lượng sau khi giải nén (2 MB), chặn tệp nén bom làm treo trình duyệt." },
      { type: "security", text: "Nâng Next.js lên 16.5.3 và zod 4.6.7; kiểm tra npm audit cho phụ thuộc production không còn lỗ hổng." },
      { type: "improvement", text: "Giao diện điện thoại: trang chủ đưa ô tìm công cụ lên màn hình đầu, nút và lựa chọn đủ lớn để chạm (khoảng 40px), kết quả hiện ngay dưới ô nhập thay vì sau các tùy chọn phụ." },
      { type: "improvement", text: "Tìm kiếm tìm được theo từ đồng nghĩa và không cần gõ dấu (ví dụ 2fa ra TOTP, webhook ra HMAC, ma qr ra Mã QR) ở cả trang chủ và Command Palette." },
      { type: "improvement", text: "Thanh bên có thể thu gọn từng nhóm và nhớ trạng thái; nút Dùng ví dụ ở các công cụ mới; khung chờ khi chuyển trang; nút Cài ứng dụng và trang offline riêng; tôn trọng cài đặt giảm chuyển động của hệ thống." },
      { type: "improvement", text: "Tách các thành phần lớn (JWT Decoder, Regex Tester) thành nhiều tệp nhỏ, hành vi giữ nguyên." },
      { type: "improvement", text: "Runtime AI (Transformers.js, ONNX) không còn nằm trong kho mã mà được sinh lúc build, giảm khoảng 40 MB." },
      { type: "improvement", text: "CI chạy coverage với ngưỡng tối thiểu, thêm kiểm thử cho lưu trạng thái và cài đặt, và ảnh chụp giao diện cho các công cụ mới." },
      { type: "fix", text: "Tạo mã QR: tải PNG không còn bị CSP chặn, và địa chỉ có cổng như localhost:3000 không bị nhầm thành giao thức." },
    ],
  },
  {
    version: "v1.3.0",
    date: "03 tháng 10, 2026",
    summary:
      "Thêm 4 công cụ mới, kéo-thả tệp và tải kết quả về, phím tắt / ở mọi trang, giảm mạnh dung lượng tải ban đầu và song ngữ hoá toàn bộ các trang giới thiệu, chính sách.",
    changes: [
      { type: "feature", text: "Ảnh ↔ Base64: chuyển ảnh thành Data URI / Base64 / thẻ <img> / CSS / Markdown / JSON và giải mã ngược để xem trước, nhận diện loại tệp thật bằng chữ ký byte." },
      { type: "feature", text: "Định dạng SQL: làm đẹp theo 12 hệ quản trị (PostgreSQL, MySQL, T-SQL, PL/SQL, BigQuery, Snowflake…) hoặc nén thành một dòng mà không đụng tới chuỗi và định danh." },
      { type: "feature", text: "Tạo mật khẩu & passphrase: dùng bộ sinh số ngẫu nhiên mật mã của trình duyệt (không thiên lệch), hiển thị entropy, độ mạnh và thời gian bẻ khoá ước tính; không lưu hay chia sẻ mật khẩu." },
      { type: "feature", text: "Kiểm tra JSON Schema: liệt kê từng lỗi kèm đường dẫn, hỗ trợ draft-04 đến 2020-12 và $ref nội bộ; chạy được dưới CSP nghiêm ngặt vì không dùng eval; tạo schema khởi đầu từ dữ liệu mẫu." },
      { type: "feature", text: "Kéo-thả tệp văn bản vào ô nhập của hơn 20 công cụ (từ chối tệp nhị phân hoặc lớn hơn 5 MB) và nút Tải về cho JSON Formatter, Base64, Markdown, So sánh JSON." },
      { type: "feature", text: "Phím / mở nhanh Command Palette ở mọi trang công cụ (ở trang chủ vẫn là đưa con trỏ vào ô tìm kiếm)." },
      { type: "improvement", text: "Giảm khoảng 35% JS tải ở mọi trang (từ ~415 KB xuống ~270 KB gzip): schema Zod chỉ tải khi khôi phục trạng thái, Command Palette chỉ tải khi mở lần đầu." },
      { type: "improvement", text: "Trang Giới thiệu, Chính sách bảo mật, Điều khoản, Phím tắt, 404 và màn hình lỗi giờ có đủ tiếng Việt và tiếng Anh; chuỗi giao diện còn lại của thanh bên, chân trang, sao chép/chia sẻ chuyển sang từ điển có kiểm tra kiểu." },
      { type: "improvement", text: "Gom logic sao chép, tải về và kéo-thả vào các hook dùng chung (useCopy, useDownload, useTextFileDrop)." },
      { type: "fix", text: "Trang Phím tắt chỉ còn liệt kê những phím tắt thật sự hoạt động; bỏ các phím chưa từng được cài đặt." },
      { type: "improvement", text: "Đổi tên thương hiệu thành Verdbench. Cài đặt đã xuất từ bản cũ vẫn nhập được, dữ liệu đã lưu trên trình duyệt được giữ nguyên." },
      { type: "improvement", text: "Bỏ nhãn \"Mới\" ở thanh bên và thẻ công cụ." },
    ],
  },
  {
    version: "v1.2.0",
    date: "03 tháng 10, 2026",
    summary:
      "Thêm 10 công cụ mới, dùng được offline như một ứng dụng (PWA), chia sẻ liên kết nén, nhớ dữ liệu nhập, yêu thích/gần đây, công cụ liên quan và bộ kiểm thử tự động.",
    changes: [
      { type: "feature", text: "Chuyển đổi Unix Timestamp: tự nhận dạng giây/mili giây/micro giây/nano giây, hiển thị theo múi giờ tuỳ chọn và đổi ngược từ ngày giờ sang timestamp." },
      { type: "feature", text: "Kiểm tra độ tương phản WCAG: đánh giá AA/AAA cho chữ thường, chữ lớn và thành phần giao diện, kèm gợi ý màu chữ đạt chuẩn." },
      { type: "feature", text: "Chuyển đổi JSON ↔ YAML ↔ TOML: chuyển hai chiều ngay trên trình duyệt, cảnh báo rõ các giá trị TOML không hỗ trợ (null, gốc không phải object)." },
      { type: "feature", text: "Nén ảnh WebP / AVIF: nén và đổi định dạng bằng canvas, chỉnh chất lượng và kích thước, so sánh trước/sau — ảnh không rời khỏi máy." },
      { type: "feature", text: "Tra cứu HTTP Status & Header: hơn 60 mã trạng thái và 40 header thông dụng, có tìm kiếm, ví dụ và sao chép một chạm." },
      { type: "feature", text: "Phân tích & tạo URL: tách URL thành thành phần, chỉnh query string bằng bảng và mã hoá/giải mã chuỗi." },
      { type: "feature", text: "So sánh JSON theo cấu trúc: bỏ qua thứ tự khoá và định dạng, liệt kê đường dẫn thêm/xoá/sửa, có chế độ bỏ qua thứ tự mảng." },
      { type: "feature", text: "Đổi số, dung lượng & màu: hệ cơ số với BigInt, SI/IEC chính xác tuyệt đối, màu HEX/RGB/HSL/OKLCH." },
      { type: "feature", text: "Tạo biểu thức Cron: chọn lịch bằng giao diện, nhận biểu thức, diễn giải và 5 lần chạy kế tiếp; dán biểu thức để chỉnh sửa ngược." },
      { type: "feature", text: "Máy tính quyền chmod: đồng bộ ô tick, bát phân và ký hiệu, hỗ trợ setuid/setgid/sticky, sinh lệnh và cảnh báo rủi ro." },
      { type: "feature", text: "Nút Chia sẻ: sao chép liên kết chứa sẵn trạng thái công cụ trong phần #hash của URL, được nén bằng deflate (không gửi dữ liệu lên máy chủ), có mặt ở hầu hết các công cụ nhập liệu." },
      { type: "feature", text: "Ứng dụng web cài đặt được (PWA): dùng offline sau lần truy cập đầu, tự lưu sẵn mọi trang công cụ." },
      { type: "feature", text: "Nhớ dữ liệu nhập gần nhất của từng công cụ ngay trên trình duyệt (không áp dụng cho JWT), có nút Xoá dữ liệu lưu ở thanh bên." },
      { type: "feature", text: "Mục Công cụ liên quan ở cuối trang tài liệu của mỗi công cụ." },
      { type: "feature", text: "Yêu thích và Gần đây: gắn sao công cụ ở thanh bên để ghim lên đầu, ⌘K hiển thị nhóm Yêu thích/Gần đây và tìm theo từ khoá mô tả." },
      { type: "feature", text: "Xuất/nhập cài đặt: lưu danh sách yêu thích, ngôn ngữ và giao diện ra tệp JSON rồi khôi phục trên thiết bị khác." },
      { type: "fix", text: "Sửa lỗi crash \"MenuGroupContext is missing\" khi mở các menu thả xuống có nhãn (ví dụ Mẫu kế hoạch trong SQL EXPLAIN Visualizer)." },
      { type: "fix", text: "Sửa lỗi hydration (React #418) do định dạng số theo ngôn ngữ trình duyệt và do kết quả phụ thuộc thời gian/múi giờ ở Cron Visualizer, JWT Security Audit, SQL EXPLAIN và DB PK Calculator." },
      { type: "improvement", text: "Dọn toàn bộ lỗi và cảnh báo ESLint (any, effect gọi setState, component tạo trong lúc render, import thừa)." },
      { type: "improvement", text: "Giảm mạnh dung lượng tải trang: từ vựng tokenizer và quicktype chỉ tải khi dùng, highlight.js chỉ nạp các ngôn ngữ cần thiết (trang JSON → Code từ ~1 MB xuống ~450 KB gzip, AI Tokenizer từ ~2,9 MB xuống ~0,45 MB ban đầu)." },
      { type: "security", text: "Thêm Content-Security-Policy và các header bảo mật (nosniff, frame-ancestors, Referrer-Policy, Permissions-Policy, HSTS); kiểm tra chéo dữ liệu từ liên kết chia sẻ bằng schema Zod; đưa các gói chỉ dùng khi phát triển ra khỏi dependencies (npm audit sạch)." },
      { type: "improvement", text: "Trợ năng: đạt WCAG 2.1 A/AA (không còn lỗi serious/critical của axe) ở cả giao diện sáng và tối cho mọi trang; thêm nhãn cho ô nhập, thanh trượt, nút biểu tượng; chỉnh màu để đủ độ tương phản." },
      { type: "improvement", text: "Nhật ký lỗi cục bộ và báo cáo lỗi ẩn danh tùy chọn (mặc định tắt, chỉ bật khi quản trị viên cấu hình điểm nhận và bạn đồng ý). Thêm lệnh npm run new-tool để tạo công cụ mới đầy đủ trang, tài liệu, bản dịch, test." },
      { type: "improvement", text: "Thêm kiểm thử tự động: Vitest cho các hàm lõi (npm test) và Playwright smoke test mở mọi trang công cụ cùng mọi menu thả xuống (npm run test:e2e), chạy trong GitHub Actions CI." },
    ],
  },
  {
    version: "v1.1.0",
    date: "01 tháng 10, 2026",
    summary:
      "Bổ sung 7 công cụ mới — nâng tổng số lên 16 công cụ — xoay quanh thiết kế UI, animation, SEO và tự động hóa code, cùng một nhóm Design hoàn toàn mới.",
    changes: [
      { type: "feature", text: "Trình tạo Theme shadcn/ui: sinh trọn bộ biến CSS HSL cho Light & Dark từ 1 màu Primary, tự đảm bảo tương phản chuẩn WCAG AA." },
      { type: "feature", text: "Framer Motion Spring Visualizer: tinh chỉnh trực quan stiffness/damping/mass/velocity, xem đường cong dao động và sao chép mã React chính xác." },
      { type: "feature", text: "Chuyển đổi CSS sang Tailwind: map CSS thuần sang class Tailwind theo đúng thang đo mặc định, dùng arbitrary value cho mọi trường hợp không khớp." },
      { type: "feature", text: "Trình mô phỏng lịch Cron: diễn giải biểu thức Cron bằng ngôn ngữ tự nhiên, tính lần chạy kế tiếp với dropdown chọn múi giờ hiển thị (UTC, giờ thiết bị, hoặc múi giờ server phổ biến)." },
      { type: "feature", text: "Chuyển đổi SVG sang React Component: sinh component .tsx có kiểu dữ liệu đầy đủ, hỗ trợ cả React DOM lẫn react-native-svg, kéo-thả tệp .svg trực tiếp." },
      { type: "feature", text: "Trình xem trước Open Graph & SEO: mô phỏng link chia sẻ trên Google/Facebook/Twitter kèm bộ đếm ký tự cảnh báo và xuất sẵn code Next.js Metadata." },
      { type: "improvement", text: "Thêm nhóm công cụ \"Thiết kế\" (Design) mới trong sidebar và trang chủ để chứa các công cụ UI/UX." },
      { type: "improvement", text: "Đồng bộ lại toàn bộ trang Giới thiệu và Phím tắt để tự động lấy danh sách công cụ từ registry — không còn số liệu hay danh sách bị lạc hậu theo thời gian." },
    ],
  },
  {
    version: "v1.0.0",
    date: "28 tháng 9, 2026",
    label: "Phát hành chính thức",
    labelVariant: "stable",
    summary:
      "Phát hành công khai lần đầu của Verdbench với 9 công cụ lập trình viên client-side hoàn chỉnh, hỗ trợ song ngữ Việt–Anh và giao diện Emerald hiện đại.",
    changes: [
      { type: "feature", text: "Kiểm tra & Định dạng JSON với syntax highlighting và cây JSON trực quan." },
      { type: "feature", text: "Chuyển đổi JSON sang TypeScript, C#, Java, Python, Go, Dart (Quicktype Core)." },
      { type: "feature", text: "Chuyển lệnh cURL sang fetch / axios / Python requests / curl bash." },
      { type: "feature", text: "UUID v4 / UUID v7 / ULID Generator với chế độ bulk (tối đa 500), Base64 và tùy chọn định dạng." },
      { type: "feature", text: "Hash Generator: SHA-1, SHA-256, SHA-384, SHA-512 (Web Crypto API) và MD5 (pure JS) — hỗ trợ văn bản & tệp kéo thả." },
      { type: "feature", text: "Mã hóa / Giải mã Base64 & Base64 URL-Safe, URL Encode/Decode, HTML Entity Encode/Decode." },
      { type: "feature", text: "Giải mã JWT Token: xem Header, Payload và trạng thái chữ ký (HMAC-SHA256)." },
      { type: "feature", text: "Trình soạn thảo Markdown với Preview trực tiếp, theme GitHub, chế độ toàn màn hình." },
      { type: "feature", text: "Kiểm tra Biểu thức Regex: tô màu match, capture groups, bảng cheatsheet đầy đủ." },
      { type: "feature", text: "So sánh Text Diff theo từng ký tự và từng dòng (Myers diff algorithm)." },
      { type: "feature", text: "Hỗ trợ song ngữ Tiếng Việt và English với LanguageProvider toàn cục." },
      { type: "feature", text: "Chế độ tối / sáng tự động theo hệ thống, có thể ghi đè thủ công." },
      { type: "feature", text: "Command Palette (⌘K) để tìm và chuyển nhanh giữa các công cụ." },
      { type: "feature", text: "Phím tắt bàn phím ⌘1–⌘9 để mở trực tiếp từng công cụ." },
      { type: "feature", text: "Tài liệu SEO & FAQ chi tiết dưới mỗi công cụ để hỗ trợ Google AdSense." },
      { type: "security", text: "Tất cả xử lý được thực hiện 100% phía trình duyệt (Client-Side) — dữ liệu không bao giờ rời khỏi thiết bị." },
    ],
  },
  {
    version: "v0.9.0",
    date: "25 tháng 9, 2026",
    label: "Beta",
    labelVariant: "stable",
    summary:
      "Giai đoạn Beta nội bộ. Hoàn thiện kiến trúc App Router, tích hợp shadcn/ui và triển khai luồng dữ liệu song ngữ.",
    changes: [
      { type: "feature", text: "Thiết lập dự án Next.js 15 App Router với TypeScript strict mode." },
      { type: "feature", text: "Tích hợp shadcn/ui, Radix UI Primitives và hệ thống design token Emerald." },
      { type: "feature", text: "Xây dựng AppSidebar, SiteHeader, ToolLayout và CommandPalette." },
      { type: "improvement", text: "Thêm PageTransition animation cho trải nghiệm điều hướng mượt mà." },
      { type: "fix", text: "Khắc phục lỗi Hydration mismatch do import `typeof window` không đúng cách." },
      { type: "fix", text: "Sửa lỗi Sidebar tự đóng khi chuyển sang trang pháp lý nhưng vẫn cho phép mở lại thủ công." },
      { type: "security", text: "Audit toàn bộ dependency — loại bỏ thư viện có lỗ hổng CVE đã biết." },
    ],
  },
  {
    version: "v0.5.0",
    date: "10 tháng 9, 2026",
    label: "Alpha",
    labelVariant: "stable",
    summary:
      "Proof-of-concept ban đầu với JSON Formatter và Regex Tester. Xác nhận kiến trúc Client-Side và tính khả thi của Web Crypto API.",
    changes: [
      { type: "feature", text: "Prototype JSON Formatter với Monaco-lite editor." },
      { type: "feature", text: "Prototype Regex Tester với real-time highlighting." },
      { type: "improvement", text: "Chứng minh Web Crypto API hoạt động ổn định với tệp lớn (>50 MB) trong trình duyệt." },
      { type: "fix", text: "Điều chỉnh CSP header để cho phép Web Workers inline." },
    ],
  },
];

function ChangeIcon({ type }: { type: ChangeType }) {
  const { icon: Icon, color, bg } = CHANGE_META[type];
  return (
    <span className={`inline-flex shrink-0 size-5 items-center justify-center rounded-md ${bg}`}>
      <Icon className={`size-3 ${color}`} />
    </span>
  );
}

function ReleaseCard({
  release,
  idx,
  defaultExpanded,
}: {
  release: Release;
  idx: number;
  defaultExpanded: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const isLatest = idx === 0;

  return (
    <article className="relative">
      {/* Timeline dot */}
      <div
        className={`absolute -left-12 flex size-8 items-center justify-center rounded-full border-2 ${
          isLatest
            ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-400"
            : "border-border/60 bg-background text-muted-foreground"
        } shadow-sm`}
      >
        {isLatest ? (
          <Rocket className="size-3.5" />
        ) : (
          <Clock className="size-3.5" />
        )}
      </div>

      {/* Release card */}
      <div
        className={`rounded-2xl border ${
          isLatest
            ? "border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card/80 to-background"
            : "border-border/60 bg-card/50"
        } overflow-hidden transition-all`}
      >
        {/* Clickable header — always visible */}
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex w-full items-start justify-between gap-4 p-5 sm:p-6 text-left group transition-colors hover:bg-muted/20"
        >
          <div className="space-y-1.5 flex-1 min-w-0">
            {/* Version + label row */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold tracking-tight text-foreground font-mono">
                {release.version}
              </h2>
              {release.label && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    release.labelVariant === "new"
                      ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                      : "border border-border/60 bg-muted text-muted-foreground"
                  }`}
                >
                  {release.labelVariant === "new" && (
                    <Sparkles className="size-2.5" />
                  )}
                  {release.label}
                </span>
              )}
              {isLatest && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-3" />
                  Hiện tại
                </span>
              )}
            </div>

            {/* Date */}
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="size-3" />
              {release.date}
            </p>

            {/* Summary — always visible */}
            <p className="text-sm text-muted-foreground leading-relaxed pt-0.5">
              {release.summary}
            </p>

            {/* Collapsed count hint */}
            {!expanded && (
              <p className="text-[11px] text-muted-foreground pt-1">
                {release.changes.length} thay đổi — nhấn để xem chi tiết
              </p>
            )}
          </div>

          {/* Expand / collapse icon */}
          <div
            className={`mt-1 flex shrink-0 size-7 items-center justify-center rounded-lg border transition-all ${
              expanded
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                : "border-border/60 bg-muted/50 text-muted-foreground group-hover:border-border group-hover:text-foreground"
            }`}
          >
            {expanded ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </div>
        </button>

        {/* Collapsible change list */}
        {expanded && (
          <div className="border-t border-border/40 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
            {/* Badge count summary */}
            <div className="mb-4 flex flex-wrap gap-2">
              {(Object.keys(CHANGE_META) as ChangeType[]).map((type) => {
                const count = release.changes.filter((c) => c.type === type).length;
                if (count === 0) return null;
                const meta = CHANGE_META[type];
                const Icon = meta.icon;
                return (
                  <span
                    key={type}
                    className={`inline-flex items-center gap-1 rounded-md ${meta.bg} px-2 py-0.5 text-[10px] font-semibold ${meta.color}`}
                  >
                    <Icon className="size-2.5" />
                    {count} {meta.label}
                  </span>
                );
              })}
            </div>

            <ul className="space-y-2.5">
              {release.changes.map((change, cIdx) => (
                <li key={cIdx} className="flex items-start gap-2.5 text-sm">
                  <ChangeIcon type={change.type} />
                  <span className="text-foreground/85 leading-relaxed">
                    {change.text}
                  </span>
                </li>
              ))}
            </ul>

            {/* Collapse button at the bottom */}
            <button
              onClick={() => setExpanded(false)}
              className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronUp className="size-3.5" />
              Thu gọn
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function ChangelogContent() {
  const [allExpanded, setAllExpanded] = useState<boolean | null>(null);

  return (
    <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      {/* Back to home */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-xs"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay về trang chủ</span>
        </Link>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          Verdbench • Lịch sử cập nhật
        </span>
      </div>

      {/* Page header */}
      <div className="space-y-3 border-b border-border/60 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <Rocket className="size-3.5" />
          <span>Release Notes</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Changelog & Lịch sử cập nhật
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Theo dõi mọi tính năng mới, cải tiến hiệu năng và bản vá lỗi của
          Verdbench theo từng phiên bản. Mỗi bản cập nhật đều hướng tới mục tiêu
          mang lại trải nghiệm lập trình viên nhanh hơn, an toàn hơn.
        </p>
      </div>

      {/* Legend + global expand/collapse controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(Object.entries(CHANGE_META) as [ChangeType, (typeof CHANGE_META)[ChangeType]][]).map(
            ([type, meta]) => {
              const Icon = meta.icon;
              return (
                <div
                  key={type}
                  className={`inline-flex items-center gap-1.5 rounded-lg ${meta.bg} px-2.5 py-1 text-[11px] font-semibold ${meta.color}`}
                >
                  <Icon className="size-3" />
                  {meta.label}
                </div>
              );
            },
          )}
        </div>

        {/* Expand / Collapse all */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => setAllExpanded(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <ChevronDown className="size-3.5" />
            Mở tất cả
          </button>
          <button
            onClick={() => setAllExpanded(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:border-border hover:text-foreground transition-colors"
          >
            <ChevronUp className="size-3.5" />
            Thu tất cả
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-emerald-500/40 via-border/40 to-transparent" />

        <div className="flex flex-col gap-8 pl-12">
          {RELEASES.map((release, idx) => (
            <ReleaseCard
              key={`${release.version}-${allExpanded}`}
              release={release}
              idx={idx}
              defaultExpanded={allExpanded !== null ? allExpanded : idx === 0}
            />
          ))}
        </div>
      </div>

      {/* Footer nav */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link
          href="/"
          className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
        >
          ← Quay lại Bảng điều khiển
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/about" className="hover:text-foreground hover:underline transition-colors">
            Giới thiệu
          </Link>
          <span>•</span>
          <Link href="/shortcuts" className="hover:text-foreground hover:underline transition-colors">
            Phím tắt
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
