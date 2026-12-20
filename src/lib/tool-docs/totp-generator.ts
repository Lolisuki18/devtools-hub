import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Mã TOTP 2FA (TOTP Generator)",
  category: "Nhóm Bảo mật (Security)",
  overview:
    "Mã 6 chữ số đổi mỗi 30 giây trong Google Authenticator, Authy hay 1Password chính là TOTP (RFC 6238): HMAC của một secret chung với số bước thời gian hiện tại. Công cụ này tạo đúng các mã đó từ secret base32 hoặc liên kết `otpauth://` (nội dung của mã QR khi đăng ký 2FA), giúp bạn thử và gỡ lỗi luồng xác thực hai lớp mà không cần điện thoại. Mọi thứ chạy trong trình duyệt, secret không được lưu.",
  features: [
    {
      title: "Kiểm chứng bằng vector chuẩn RFC",
      description:
        "Kết quả khớp các vector công bố trong RFC 4226 (HOTP) và RFC 6238 (TOTP) cho SHA-1, SHA-256 và SHA-512, nên bạn tin được mã sinh ra giống ứng dụng xác thực thật.",
    },
    {
      title: "Nhận secret base32 hoặc liên kết otpauth",
      description:
        "Secret được chấp nhận ở dạng ứng dụng hiển thị (chữ thường, có dấu cách hoặc gạch nối đều được). Dán liên kết `otpauth://totp/…` thì tự đọc nhà cung cấp, tài khoản, thuật toán, số chữ số và chu kỳ.",
    },
    {
      title: "Mã trước, hiện tại, tiếp theo và đếm ngược",
      description:
        "Hiện cả mã của chu kỳ trước và sau để bạn kiểm tra cửa sổ chấp nhận lệch giờ của máy chủ, kèm thanh đếm ngược tới lúc mã đổi và giờ UTC dùng để tính.",
    },
  ],
  cheatsheet: {
    title: "Thông số mặc định của otpauth",
    description: "Hầu hết dịch vụ dùng mặc định, và ứng dụng xác thực thường bỏ qua tùy chọn khác:",
    headers: ["Tham số", "Mặc định", "Ghi chú"],
    rows: [
      ["algorithm", "SHA1", "SHA256 và SHA512 hợp lệ nhưng nhiều app không hỗ trợ"],
      ["digits", "6", "Có thể là 7 hoặc 8"],
      ["period", "30", "Tính bằng giây"],
      ["secret", "(bắt buộc)", "base32, nên từ 16 byte (128 bit) trở lên"],
    ],
  },
  faqs: [
    {
      question: "Vì sao mã của tôi bị máy chủ từ chối?",
      answer:
        "Thường do đồng hồ lệch: TOTP dựa vào giờ hiện tại, nên nếu giờ máy hay máy chủ lệch quá một chu kỳ thì mã không khớp. Hãy so sánh giờ UTC hiển thị với giờ thật, và thử mã trước hoặc sau. Nguyên nhân khác là sai thuật toán, số chữ số hoặc chu kỳ so với cấu hình phía máy chủ.",
    },
    {
      question: "Có dùng secret thật của tài khoản ở đây được không?",
      answer:
        "Công cụ không gửi hay lưu secret, nhưng secret thật chính là chìa khóa vào tài khoản của bạn, nên chỉ nên dùng secret thử nghiệm. Với tài khoản thật hãy dùng ứng dụng xác thực chuyên dụng.",
    },
    {
      question: "TOTP khác HOTP thế nào?",
      answer:
        "HOTP dựa trên một bộ đếm tăng sau mỗi lần dùng, còn TOTP dùng thời gian chia thành các bước cố định (mặc định 30 giây) làm bộ đếm. Công cụ này chỉ hỗ trợ TOTP, liên kết `otpauth://hotp` sẽ bị từ chối.",
    },
  ],
};
