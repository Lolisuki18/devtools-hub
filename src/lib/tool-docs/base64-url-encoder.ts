import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Mã hóa & Giải mã Base64 / URL (Base64 & URL Encoder/Decoder)",
    category: "Nhóm Mã hóa (Encoding)",
    overview:
      "Base64 là kỹ thuật chuyển đổi dữ liệu nhị phân (Binary) sang tập hợp 64 ký tự ASCII an toàn cho việc truyền tải qua các giao thức vốn chỉ hỗ trợ văn bản (như email MIME, HTTP Headers, JSON). Trong khi đó, URL Encoding (Percent-encoding theo chuẩn RFC 3986) chuyển đổi các ký tự đặc biệt thành định dạng %XX để tránh xung đột với các thành phần điều khiển của URI. Tiện ích này của Verdbench cung cấp giải pháp chuyển đổi hai chiều tức thì giữa Text thô, Base64 tiêu chuẩn, URL-Safe Base64 và URL Percent-Encoding với sự hỗ trợ đầy đủ bảng mã Unicode UTF-8 đa ngôn ngữ.",
    features: [
      {
        title: "Hỗ trợ URL-Safe Base64 (RFC 4648 §5)",
        description:
          "Tự động thay thế các ký tự xung đột URL: '+' đổi thành '-', '/' đổi thành '_', và tùy chọn lược bỏ dấu đệm '=' dùng trong JWT và WebSafe URL.",
      },
      {
        title: "Bảo toàn bảng mã Unicode UTF-8",
        description:
          "Sử dụng TextEncoder và TextDecoder Web API để mã hóa chính xác 100% tiếng Việt có dấu, emoji và ký tự đặc biệt mà không bao giờ bị lỗi 'URI malformed' hay 'Latin1 out of range'.",
      },
      {
        title: "Hoán đổi chế độ 1-click",
        description:
          "Chuyển đổi linh hoạt giữa Encode và Decode, xem dung lượng byte thực tế và tỷ lệ tăng kích thước payload (thường tăng ~33% đối với Base64).",
      },
    ],
    cheatsheet: {
      title: "So sánh tập ký tự Base64 tiêu chuẩn, URL-Safe Base64 & URL Encoding",
      description:
        "Bảng quy chuẩn chuyển đổi giữa các chuẩn mã hóa phổ biến trong phát triển Web & API:",
      headers: ["Đặc tính", "Base64 Tiêu chuẩn (RFC 4648 §4)", "URL-Safe Base64 (RFC 4648 §5)", "URL Percent-Encoding (RFC 3986)"],
      rows: [
        [
          "Bảng chữ cái (Charset)",
          "A-Z, a-z, 0-9, '+', '/'",
          "A-Z, a-z, 0-9, '-', '_'",
          "Ký tự an toàn giữ nguyên, ký tự khác thành %HEX",
        ],
        [
          "Ký tự đệm (Padding)",
          "Sử dụng dấu '=' (0, 1 hoặc 2 dấu)",
          "Thường lược bỏ dấu '=' (như trong JWT)",
          "Không áp dụng",
        ],
        [
          "Mục đích sử dụng chính",
          "Đính kèm tệp tin Email, Data URI ảnh, Basic Auth header",
          "JWT Token, Query parameters, Cookie, Webhook signature",
          "Query string URL (?q=...), Form data POST (x-www-form-urlencoded)",
        ],
        [
          "Độ phình dữ liệu (Overhead)",
          "Tăng chính xác ~33.3% dung lượng",
          "Tăng chính xác ~33.3% dung lượng",
          "Thay đổi tùy theo số lượng ký tự đặc biệt (mỗi byte = 3 ký tự)",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao Base64 lại làm tăng khoảng 33% dung lượng tệp tin?",
        answer:
          "Cơ chế của Base64 là gom cụm mỗi 3 byte nhị phân (3 x 8 = 24 bit) và chia nhỏ thành 4 khối, mỗi khối 6 bit (4 x 6 = 24 bit). Mỗi khối 6 bit tương ứng với 1 ký tự ASCII có giá trị từ 0 đến 63. Vì vậy, cứ 3 byte đầu vào sẽ tạo thành 4 byte đầu ra, làm tăng chính xác 4/3 = 133.33% dung lượng so với dữ liệu gốc.",
      },
      {
        question: "Dấu bằng '=' (padding) ở cuối chuỗi Base64 có ý nghĩa gì?",
        answer:
          "Khi số byte đầu vào không chia hết cho 3, trình mã hóa sẽ thêm các byte 0 vào cuối và dùng ký tự '=' để báo hiệu cho trình giải mã biết có bao nhiêu byte bù (1 dấu '=' nghĩa là thiếu 1 byte, 2 dấu '=' nghĩa là thiếu 2 byte). Trong URL-Safe Base64 và JWT, dấu '=' thường bị lược bỏ vì độ dài chuỗi có thể suy luận trực tiếp số byte cần đệm modulo 4.",
      },
      {
        question: "Base64 có phải là một thuật toán mã hóa bảo mật (Encryption) không?",
        answer:
          "Không. Base64 là mã hóa biểu diễn (Encoding), không phải là mã hóa bảo mật (Encryption). Bất kỳ ai cũng có thể giải mã Base64 về dạng thô ngay lập tức mà không cần mật khẩu hay khóa bí mật. Bạn tuyệt đối không được dùng Base64 để che giấu mật khẩu, token hay dữ liệu riêng tư mà không đi kèm thuật toán mã hóa (như AES-GCM).",
      },
      {
        question: "Tại sao hàm btoa() có sẵn trong JavaScript thường xuyên bị lỗi với tiếng Việt?",
        answer:
          "Hàm nguyên bản btoa() của trình duyệt chỉ hỗ trợ dải ký tự Latin1 (mã ASCII từ 0 đến 255). Các ký tự tiếng Việt hoặc Emoji sử dụng 2 đến 4 byte trong UTF-8, vượt quá 255 dẫn đến lỗi 'Character Out of Range'. Verdbench khắc phục triệt để bằng cách chuyển chuỗi sang Uint8Array qua TextEncoder trước khi chuyển đổi.",
      },
    ],
  };
