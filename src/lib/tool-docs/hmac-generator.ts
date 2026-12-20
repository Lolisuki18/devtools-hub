import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Tạo HMAC (HMAC Generator)",
  category: "Nhóm Bảo mật (Security)",
  overview:
    "HMAC là chữ ký dựa trên một khóa bí mật dùng chung, được webhook (GitHub, Stripe, Shopify…), API ký yêu cầu và JWT HS256 sử dụng để chứng minh thông điệp không bị sửa và đến từ đúng người gửi. Công cụ này tính HMAC bằng Web Crypto ngay trong trình duyệt, và có ô kiểm tra chữ ký nhận được để bạn gỡ lỗi khi chữ ký webhook không khớp. Khóa và thông điệp không rời khỏi máy bạn.",
  features: [
    {
      title: "SHA-1, SHA-256, SHA-384, SHA-512",
      description:
        "Kết quả kiểm chứng bằng các vector chuẩn RFC 2202 và RFC 4231. Xuất ra hex, base64 hoặc base64url tùy dịch vụ bạn cần đối chiếu.",
    },
    {
      title: "Khóa dạng văn bản, hex hoặc base64",
      description:
        "Nhiều dịch vụ phát khóa ở dạng nhị phân mã hóa. Chọn đúng định dạng thì khóa được giải mã thành byte trước khi ký. Khóa không bao giờ được lưu hay đưa vào liên kết chia sẻ, và ô nhập được che.",
    },
    {
      title: "Kiểm tra chữ ký nhận được",
      description:
        "Dán giá trị header như `sha256=ab12…`, công cụ tự bỏ tiền tố, so sánh theo thời gian không đổi và báo khớp hay không khớp, kèm gợi ý các nguyên nhân thường gặp.",
    },
  ],
  cheatsheet: {
    title: "HMAC của các dịch vụ phổ biến",
    description: "Thuật toán và nơi chứa chữ ký ở một số dịch vụ hay gặp (kiểm tra lại tài liệu của dịch vụ):",
    headers: ["Dịch vụ", "Thuật toán", "Header", "Định dạng"],
    rows: [
      ["GitHub webhook", "SHA-256", "X-Hub-Signature-256", "hex, tiền tố sha256="],
      ["Stripe webhook", "SHA-256", "Stripe-Signature (v1=)", "hex, ký trên `timestamp.payload`"],
      ["Shopify webhook", "SHA-256", "X-Shopify-Hmac-Sha256", "base64"],
      ["JWT HS256", "SHA-256", "Phần chữ ký của token", "base64url"],
    ],
  },
  faqs: [
    {
      question: "Vì sao chữ ký tôi tính không khớp với chữ ký webhook?",
      answer:
        "Nguyên nhân hay gặp nhất là thông điệp khác byte: định dạng lại JSON, thêm hay bớt xuống dòng cuối, hoặc dùng body đã được framework phân tích thay vì body thô. Sau đó là sai định dạng khóa (khóa hex bị coi là văn bản), sai thuật toán hoặc sai định dạng kết quả (hex so với base64).",
    },
    {
      question: "HMAC khác gì so với hash thông thường?",
      answer:
        "Hash như SHA-256 ai cũng tính lại được, nên không chứng minh được người gửi. HMAC trộn thêm khóa bí mật vào, chỉ người biết khóa mới tạo được chữ ký đúng. Cũng không nên tự ghép `hash(khóa + thông điệp)` vì dễ bị tấn công kéo dài độ dài (length extension).",
    },
    {
      question: "Có an toàn khi dán khóa thật vào đây không?",
      answer:
        "Công cụ chạy hoàn toàn trong trình duyệt và không gửi gì đi, nhưng thói quen tốt là chỉ dùng khóa thử nghiệm, và đổi khóa nếu bạn nghi ngờ nó đã bị lộ ở bất kỳ đâu.",
    },
  ],
};
