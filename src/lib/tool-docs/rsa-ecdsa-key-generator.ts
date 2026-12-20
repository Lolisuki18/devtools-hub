import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Tạo khóa RSA / ECDSA (RSA / ECDSA Key Generator)",
  category: "Nhóm Bảo mật (Security)",
  overview:
    "Sinh cặp khóa RSA (2048, 3072, 4096 bit), ECDSA (P-256, P-384, P-521) hoặc Ed25519 ngay trong trình duyệt bằng WebCrypto. Kết quả gồm khóa công khai và riêng tư dạng PEM (SPKI và PKCS#8), dạng JWK, dòng khóa công khai OpenSSH cho authorized_keys và vân tay SSH khớp với `ssh-keygen -lf`. Khóa không rời khỏi trang: không lưu, không gửi, không có liên kết chia sẻ.",
  features: [
    {
      title: "Bảy loại khóa",
      description: "RSA 2048/3072/4096 bit (chữ ký PKCS#1 v1.5 với SHA-256), ECDSA trên P-256/P-384/P-521 và Ed25519 nếu trình duyệt hỗ trợ. Nếu không, bạn nhận thông báo rõ ràng thay vì lỗi khó hiểu.",
    },
    {
      title: "Nhiều định dạng xuất",
      description: "PEM chuẩn (`BEGIN PUBLIC KEY`, `BEGIN PRIVATE KEY`), JWK để dùng với JWT/JWKS, và một dòng OpenSSH (`ssh-rsa`, `ecdsa-sha2-nistp256`, `ssh-ed25519`) kèm chú thích tùy chọn.",
    },
    {
      title: "Khóa riêng tư được bảo vệ khỏi vô ý",
      description: "Khóa riêng tư mặc định bị che, chỉ hiện khi bạn bấm. Công cụ cố ý không có nút chia sẻ và không lưu vào localStorage, nên khóa mất khi tải lại trang.",
    },
    {
      title: "Kiểm tra chéo với các công cụ khác",
      description: "Dán PEM công khai vào công cụ PEM Decoder để xem loại khóa, kích thước và vân tay SHA-256, hoặc dùng `openssl pkey -pubin -in ... -text` để đối chiếu.",
    },
  ],
  cheatsheet: {
    title: "Chọn loại khóa nào?",
    description: "Gợi ý cho các trường hợp phổ biến.",
    headers: ["Loại", "Kích thước khóa", "Dùng khi"],
    rows: [
      ["Ed25519", "256 bit", "SSH và chữ ký hiện đại, nhanh và nhỏ (nếu hệ thống đích hỗ trợ)"],
      ["ECDSA P-256", "256 bit", "JWT ES256, TLS, SSH, tương thích rộng"],
      ["ECDSA P-384 / P-521", "384 / 521 bit", "Yêu cầu tuân thủ mức bảo mật cao hơn"],
      ["RSA 2048", "2048 bit", "Tối thiểu cho hệ thống cũ, JWT RS256"],
      ["RSA 3072 / 4096", "3072 / 4096 bit", "Cần độ bền dài hạn hoặc quy định, tạo chậm hơn"],
    ],
  },
  faqs: [
    {
      question: "Khóa tạo ở đây có an toàn không?",
      answer: "Khóa được sinh bằng bộ sinh số ngẫu nhiên mật mã của trình duyệt (`crypto.subtle.generateKey`), không qua máy chủ nào. Vì vậy phù hợp cho khóa phát triển, thử nghiệm hoặc SSH cá nhân. Với khóa có giá trị rất cao như CA gốc hay khóa ký bản phát hành, bạn nên tạo trên máy chuyên dụng hoặc HSM.",
    },
    {
      question: "Vì sao không xuất khóa riêng tư dạng RSA PRIVATE KEY (PKCS#1)?",
      answer: "WebCrypto chỉ xuất PKCS#8, định dạng chung cho mọi loại khóa. Hầu hết công cụ hiện đại đọc được. Nếu cần PKCS#1, chuyển bằng `openssl rsa -in key.pem -traditional`.",
    },
    {
      question: "Làm sao dùng khóa SSH vừa tạo?",
      answer: "Lưu khóa riêng tư thành file (ví dụ `id_ed25519`), chạy `chmod 600` trên file đó, rồi thêm dòng OpenSSH công khai vào `~/.ssh/authorized_keys` của máy đích. Khả năng đọc khóa riêng tư PKCS#8 phụ thuộc vào phiên bản OpenSSH và loại khóa; nếu ssh từ chối tệp, hãy xem tài liệu của phiên bản bạn dùng hoặc chuyển định dạng khóa bằng OpenSSL.",
    },
  ],
};
