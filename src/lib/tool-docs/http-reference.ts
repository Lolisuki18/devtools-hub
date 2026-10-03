import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Tra cứu HTTP Status & Header",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Khi debug API, bạn liên tục phải nhớ sự khác nhau giữa 401 và 403, 301 và 308, hay `Cache-Control` với `ETag`. Công cụ này gom hơn 60 mã trạng thái HTTP và hơn 40 header thông dụng vào một bảng tra cứu có tìm kiếm tức thời: gõ mã, tên hoặc từ khoá mô tả để lọc, bấm vào biểu tượng để sao chép. Dữ liệu được đóng gói sẵn trong ứng dụng nên hoạt động cả khi không có mạng.",
    features: [
      {
        title: "Tìm kiếm tức thời",
        description:
          "Gõ `404`, `redirect`, `cache` hoặc một đoạn mô tả bằng tiếng Việt/Anh để lọc ngay. Lọc nhanh theo nhóm 1xx–5xx hoặc theo header của request/response.",
      },
      {
        title: "Giải thích rõ ràng, có ví dụ",
        description:
          "Mỗi mã trạng thái có mô tả ý nghĩa và tình huống dùng; mỗi header kèm ví dụ giá trị thực tế (Cache-Control, Content-Security-Policy, CORS, HSTS...).",
      },
      {
        title: "Sao chép một chạm",
        description:
          "Sao chép nhanh `404 Not Found` hoặc `Content-Type: application/json; charset=utf-8` vào tài liệu, test hay code review. Có thể chia sẻ liên kết với từ khoá tìm kiếm đã nhập.",
      },
    ],
    cheatsheet: {
      title: "Chọn mã trạng thái nào cho tình huống thường gặp",
      description: "Những cặp mã hay bị nhầm lẫn khi thiết kế API:",
      headers: ["Tình huống", "Mã nên dùng", "Ghi chú"],
      rows: [
        ["Chưa đăng nhập / token sai", "401 Unauthorized", "Kèm header WWW-Authenticate"],
        ["Đã đăng nhập nhưng không đủ quyền", "403 Forbidden", "Khác 401: danh tính đã rõ"],
        ["Tạo tài nguyên thành công", "201 Created", "Kèm header Location"],
        ["Xoá thành công, không trả nội dung", "204 No Content", "Không có thân phản hồi"],
        ["Dữ liệu gửi lên sai quy tắc nghiệp vụ", "422 Unprocessable Content", "400 cho cú pháp sai, 422 cho ngữ nghĩa sai"],
        ["Vượt giới hạn tần suất", "429 Too Many Requests", "Kèm Retry-After"],
        ["Chuyển hướng vĩnh viễn giữ nguyên phương thức", "308 Permanent Redirect", "301 có thể bị đổi POST thành GET"],
      ],
    },
    faqs: [
      {
        question: "Khi nào dùng 401 và khi nào dùng 403?",
        answer:
          "Dùng 401 khi client chưa xác thực hoặc thông tin xác thực không hợp lệ (người dùng cần đăng nhập lại). Dùng 403 khi máy chủ đã biết bạn là ai nhưng bạn không có quyền với tài nguyên đó; đăng nhập lại cũng không giải quyết được.",
      },
      {
        question: "301, 302, 307 và 308 khác nhau thế nào?",
        answer:
          "301 và 308 là chuyển hướng vĩnh viễn, còn 302 và 307 là tạm thời. Cặp 307/308 bắt buộc giữ nguyên phương thức và thân request, trong khi 301/302 trong thực tế thường bị trình duyệt đổi POST thành GET.",
      },
      {
        question: "Danh sách có đầy đủ mọi mã và header không?",
        answer:
          "Đây là bảng tra cứu nhanh các mã và header thường gặp dựa trên các RFC của IETF (RFC 9110 và liên quan), không phải toàn bộ danh bạ IANA. Với các header tuỳ biến (X-...), hãy xem tài liệu của dịch vụ bạn đang dùng.",
      },
    ],
  };
