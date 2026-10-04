import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trình tạo UUID / ULID & Tính mã băm (UUID/ULID & Hash Generator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Khóa chính (Primary Keys), mã định danh duy nhất (Unique Identifiers) và mã băm toàn vẹn (Cryptographic Hashes) là nền tảng cốt lõi trong thiết kế cơ sở dữ liệu, bảo mật mật khẩu và kiểm tra tính toàn vẹn tệp tin. Tiện ích này của Verdbench cung cấp bộ công cụ tất cả trong một: sinh hàng loạt UUID v4 (ngẫu nhiên), UUID v7 (sắp xếp theo thời gian tối ưu cho cơ sở dữ liệu B-Tree), ULID (26 ký tự Crockford Base32), cùng bộ tính mã băm tức thì (MD5, SHA-1, SHA-256, SHA-384, SHA-512) cho cả văn bản và tệp tin kéo thả trực tiếp bằng Web Crypto API nguyên bản.",
    features: [
      {
        title: "Hỗ trợ UUID v7 mới nhất (RFC 9562)",
        description:
          "Kết hợp 48 bit timestamp Unix mili-giây với 74 bit ngẫu nhiên, giúp khóa chính có thứ tự thời gian tự nhiên, giảm tới 50% phân mảnh chỉ mục B-Tree trong MySQL và PostgreSQL.",
      },
      {
        title: "Tính mã băm tệp tin 100% Client-Side",
        description:
          "Kéo thả tệp tin bất kỳ để tính checksum SHA-256/MD5 ngay trên trình duyệt mà không cần tải file lên mạng, đảm bảo an toàn tuyệt đối cho file tài liệu mật.",
      },
      {
        title: "Tạo hàng loạt (Bulk Generation lên tới 500 IDs)",
        description:
          "Tùy chọn định dạng linh hoạt: chữ hoa/thường, có/không dấu gạch ngang, bọc ngoặc nhọn `{...}`, hoặc mã hóa Base64 cho định danh.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối sánh chuyên sâu: UUID v4 vs UUID v7 vs ULID vs Hashing",
      description:
        "Cẩm nang lựa chọn kiểu định danh và thuật toán mã băm phù hợp cho kiến trúc hệ thống:",
      headers: ["Định danh / Thuật toán", "Độ dài", "Cơ chế sắp xếp (Sortable)", "Ưu thế kỹ thuật chính", "Ngữ cảnh ứng dụng khuyến nghị"],
      rows: [
        [
          "UUID v4 (RFC 4122)",
          "128 bit (36 ký tự hex)",
          "Không (Hoàn toàn ngẫu nhiên)",
          "Đơn giản, hỗ trợ mặc định trên mọi ngôn ngữ.",
          "Mã token ngẫu nhiên, ID phiên giao dịch tạm thời.",
        ],
        [
          "UUID v7 (RFC 9562)",
          "128 bit (36 ký tự hex)",
          "Có (Sắp xếp theo mili-giây)",
          "Tối ưu B-Tree Index, hạn chế tối đa Page Split.",
          "Primary Key trong PostgreSQL, MySQL, CockroachDB.",
        ],
        [
          "ULID (Crockford Base32)",
          "128 bit (26 ký tự ASCII)",
          "Có (Sắp xếp theo mili-giây)",
          "Ngắn gọn hơn UUID, không có dấu gạch ngang, an toàn URL.",
          "Định danh bài viết, URL công khai, hệ thống phân tán.",
        ],
        [
          "SHA-256 (Web Crypto)",
          "256 bit (64 ký tự hex)",
          "Không áp dụng (Hàm băm)",
          "Bảo mật mật mã học, kháng va chạm tuyệt đối (NIST).",
          "Kiểm tra checksum file, chữ ký số, blockchain hash.",
        ],
        [
          "MD5 (Legacy Checksum)",
          "128 bit (32 ký tự hex)",
          "Không áp dụng (Hàm băm)",
          "Tốc độ tính toán siêu nhanh, nhưng đã bị bẻ khóa.",
          "Chỉ dùng đối soát toàn vẹn file tải về, cấm dùng cho mật khẩu.",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao UUID v7 lại vượt trội hơn UUID v4 khi làm Primary Key trong Cơ sở dữ liệu?",
        answer:
          "UUID v4 hoàn toàn ngẫu nhiên. Khi ghi dữ liệu liên tục vào cơ sở dữ liệu có chỉ mục B-Tree (như InnoDB trong MySQL hay B-Tree trong PostgreSQL), các giá trị ngẫu nhiên sẽ phân tán rải rác trên toàn bộ cây chỉ mục. Điều này gây ra hiện tượng phân mảnh dữ liệu (Index Fragmentation) và chia nhỏ trang (B-Tree Page Split) liên tục, làm giảm tốc độ ghi tới 30-50%. UUID v7 mang tiền tố thời gian (timestamp-first) nên các bản ghi mới luôn được chèn tuần tự vào cuối cây chỉ mục, tối ưu hóa tốc độ ghi và dung lượng bộ nhớ đệm cache.",
      },
      {
        question: "Xác suất xảy ra trùng lặp (Collision) của UUID v4 trong thực tế là bao nhiêu?",
        answer:
          "UUID v4 có 122 bit ngẫu nhiên (tổng cộng 2^122 khả năng, tương đương khoảng 5.3 x 10^36 giá trị). Để có 50% xác suất xảy ra ít nhất một vụ trùng lặp, hệ thống của bạn phải sinh ra khoảng 2.71 tỷ tỷ (2.71 x 10^18) UUID. Nói cách khác, ngay cả khi bạn sinh 1 tỷ UUID mỗi giây liên tục trong 85 năm, xác suất xảy ra 1 va chạm duy nhất vẫn chỉ là một phần tỷ.",
      },
      {
        question: "Tính mã băm tệp tin (File Checksum) dung lượng lớn trên trình duyệt có an toàn và tốn RAM không?",
        answer:
          "Verdbench sử dụng API HTML5 FileReader đọc dữ liệu tệp tin dưới dạng mảng byte cục bộ (ArrayBuffer) và truyền thẳng vào Web Crypto API của trình duyệt. Tệp tin không bao giờ được upload lên internet. Quá trình xử lý diễn ra tức thì và giải phóng bộ nhớ ngay sau khi băm xong.",
      },
      {
        question: "Hàm băm (Hash Function) khác thuật toán mã hóa (Encryption) như thế nào?",
        answer:
          "Hàm băm là thuật toán một chiều (One-way Function): bạn có thể dễ dàng chuyển văn bản thành mã băm, nhưng về mặt toán học không thể dịch ngược mã băm về lại văn bản gốc. Mã hóa là thuật toán hai chiều (Two-way Function): dữ liệu được mã hóa bằng khóa bí mật và có thể giải mã nguyên vẹn bằng khóa tương ứng.",
      },
    ],
  };
