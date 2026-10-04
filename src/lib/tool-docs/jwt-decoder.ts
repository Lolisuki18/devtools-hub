import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Giải mã & Kiểm tra Token JWT (JSON Web Token Inspector)",
    category: "Nhóm Mã hóa (Encoding)",
    overview:
      "JSON Web Token (JWT - chuẩn RFC 7519) là định dạng token mở, gọn nhẹ và khép kín (self-contained) được sử dụng rộng rãi để truyền tải thông tin an toàn giữa các bên dưới dạng đối tượng JSON. JWT thường được sử dụng trong xác thực người dùng (Authentication) và ủy quyền phân quyền (Authorization) trong các hệ thống OAuth 2.0 và OpenID Connect (OIDC). Tiện ích JWT Decoder của Verdbench cho phép bạn phân tách tức thì 3 phần của token (Header, Payload, Signature), phân tích trạng thái hết hạn (Expiration), giải thích chi tiết các Registered Claims và hỗ trợ xác thực chữ ký (Signature Verification) bằng khóa bí mật HMAC SHA-256 hoàn toàn an toàn ngay trên trình duyệt.",
    features: [
      {
        title: "Phân tách trực quan 3 thành phần",
        description:
          "Tô màu phân biệt rõ ràng: Header (Màu đỏ/hồng), Payload (Màu tím/xanh), và Chữ ký số Signature (Màu lục/lam).",
      },
      {
        title: "Kiểm tra hạn sử dụng thời gian thực",
        description:
          "Tự động chuyển đổi Unix Timestamp của các claim exp (hết hạn), iat (thời điểm cấp), nbf (chưa có hiệu lực) sang ngày giờ địa phương và hiển thị countdown còn bao lâu thì hết hạn.",
      },
      {
        title: "Xác thực chữ ký cục bộ bằng Web Crypto API",
        description:
          "Hỗ trợ nhập Secret Key để xác thực chữ ký HMAC-SHA256 (HS256) trực tiếp bằng API mật mã học của trình duyệt mà không gửi token ra ngoài internet.",
      },
    ],
    cheatsheet: {
      title: "Cấu trúc giải phẫu JWT & Bảng các Registered Claims tiêu chuẩn",
      description:
        "Chi tiết các thuộc tính chuẩn RFC 7519 thường gặp trong Payload của Token JWT:",
      headers: ["Claim Key", "Tên đầy đủ (RFC 7519)", "Ý nghĩa kỹ thuật", "Ví dụ thực tế"],
      rows: [
        ["iss", "Issuer", "Đơn vị/Server phát hành token", '"https://auth.verdbench.ninhhub.id.vn"'],
        ["sub", "Subject", "Mã định danh duy nhất của người dùng (User ID)", '"usr_9a8b7c6d5e"'],
        ["aud", "Audience", "Đối tượng mà token này hướng tới (API Resource)", '"https://api.verdbench.ninhhub.id.vn/v1"'],
        ["exp", "Expiration Time", "Thời điểm token hết hiệu lực (Unix Timestamp)", "1790850000 (01/10/2026)"],
        ["nbf", "Not Before", "Thời điểm bắt đầu có hiệu lực (Token bị từ chối trước mốc này)", "1790840000"],
        ["iat", "Issued At", "Thời điểm token được sinh ra", "1790840000"],
        ["jti", "JWT ID", "Định danh duy nhất của token, chống tấn công phát lại (Replay Attack)", '"jwt_unique_id_12345"'],
      ],
    },
    faqs: [
      {
        question: "Dán Token JWT vào Verdbench có làm lộ dữ liệu mật khẩu hay token không?",
        answer:
          "Tuyệt đối an toàn. Các công cụ giải mã JWT trực tuyến thông thường (như jwt.io) có thể ghi log token của bạn về máy chủ phân tích của họ. Tại Verdbench, việc giải mã chỉ đơn thuần là phân tách chuỗi bằng dấu chấm '.' và giải mã Base64URL trong bộ nhớ RAM trình duyệt. Không có bất kỳ dữ liệu nào rời khỏi thiết bị của bạn.",
      },
      {
        question: "Tại sao không bao giờ nên lưu trữ mật khẩu hoặc số thẻ tín dụng trong JWT Payload?",
        answer:
          "JWT chỉ được mã hóa biểu diễn (Base64URL encoded) và ký số chống giả mạo (Signed), chứ KHÔNG hề được mã hóa bí mật (Encrypted - trừ khi dùng JWE). Bất kỳ ai chặn được gói tin hoặc xem qua DevTools đều có thể giải mã đọc toàn bộ nội dung Payload trong 1 giây. Vì vậy, JWT chỉ nên chứa các thông tin định danh công khai (User ID, Role, Permissions).",
      },
      {
        question: "Lỗ hổng 'Algorithm Confusion Attack' (alg: none) là gì?",
        answer:
          "Đây là lỗ hổng nghiêm trọng xảy ra khi backend chấp nhận header `{\"alg\": \"none\"}` từ phía client và bỏ qua bước kiểm tra chữ ký số. Kẻ tấn công có thể sửa đổi payload thành `{\"role\": \"admin\"}` rồi gửi lên máy chủ mà không cần chữ ký. Để phòng chống, hệ thống backend phải luôn kiểm tra và chỉ định rõ thuật toán xác thực (ví dụ: chỉ cho phép HS256 hoặc RS256).",
      },
      {
        question: "Sự khác biệt giữa Access Token và Refresh Token là gì?",
        answer:
          "Access Token (thường là JWT) có thời gian sống rất ngắn (5 đến 15 phút) dùng để xác thực nhanh tại các API Gateway mà không cần truy vấn Database. Refresh Token có thời gian sống dài (nhiều tuần/tháng), được lưu trữ an toàn trong HttpOnly Cookie để yêu cầu máy chủ cấp một Access Token mới khi cái cũ hết hạn.",
      },
    ],
  };
